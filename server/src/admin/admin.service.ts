import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MemberStatus, StockMovementType, UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import * as XLSX from 'xlsx';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import {
  CreateMedicalEventDto,
  UpdateMedicalEventDto,
} from './dto/calendar.dto';
import { CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';
import { CreateShiftDto, UpdateShiftDto } from './dto/shift.dto';
import {
  AddStockDistributionDto,
  CreateMedicationDto,
  CreateStockMovementDto,
  UpdateMedicationDto,
} from './dto/stock.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async getStockDashboard(search?: string) {
    const items = await this.prisma.medication.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search } },
              { reference: { contains: search } },
              { category: { contains: search } },
            ],
          }
        : undefined,
      orderBy: { updatedAt: 'desc' },
    });
    const movements = await this.prisma.stockMovement.findMany({
      include: {
        medication: true,
        performedBy: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return {
      summary: this.buildStockSummary(items),
      items: items.map((item) => this.mapMedication(item)),
      movements: movements.map((movement) => ({
        id: movement.id,
        item: movement.medication.name,
        type: movement.type,
        quantity:
          movement.type === StockMovementType.OUT
            ? -movement.quantity
            : movement.quantity,
        note: movement.note,
        date: movement.createdAt,
        user: `${movement.performedBy.firstName} ${movement.performedBy.lastName}`,
      })),
    };
  }

  async lookupStudentByBadge(badge: string) {
    const cleanBadge = badge.trim();
    if (!cleanBadge) {
      throw new BadRequestException('Badge étudiant requis');
    }

    const lookupUrl = process.env.STUDENT_LOOKUP_URL;
    const vmBaseUrl = process.env.STUDENT_VM_URL;
    const url = lookupUrl
      ? lookupUrl.replace('{badge}', encodeURIComponent(cleanBadge))
      : vmBaseUrl
        ? `${vmBaseUrl.replace(/\/$/, '')}/api/students/badge/${encodeURIComponent(cleanBadge)}`
        : '';

    if (!url) {
      throw new BadRequestException(
        'Configuration manquante: ajoutez STUDENT_LOOKUP_URL ou STUDENT_VM_URL',
      );
    }

    let response: Response;
    try {
      response = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      throw new BadRequestException('VM étudiants inaccessible');
    }

    if (response.status === 404) {
      throw new NotFoundException('Étudiant introuvable pour ce badge');
    }
    if (!response.ok) {
      throw new BadRequestException('Recherche étudiant refusée par la VM');
    }

    const payload = (await response.json()) as Record<string, unknown>;
    const source =
      this.isRecord(payload.student)
        ? payload.student
        : this.isRecord(payload.data)
          ? payload.data
          : payload;

    const firstName = this.getStringField(source, ['firstName', 'prenom', 'first_name']);
    const lastName = this.getStringField(source, ['lastName', 'nom', 'last_name']);
    const fullName =
      this.getStringField(source, ['fullName', 'fullname', 'name', 'nomComplet']) ||
      [firstName, lastName].filter(Boolean).join(' ');

    return {
      badge: this.getStringField(source, ['badge', 'badgeId', 'cardId', 'matricule']) || cleanBadge,
      fullName: fullName || 'Étudiant sans nom',
      className: this.getStringField(source, ['className', 'classe', 'class', 'group']) || null,
      raw: source,
    };
  }

  async createMedication(dto: CreateMedicationDto) {
    const item = await this.createMedicationRecord(dto);

    await this.notificationsService.checkMedicationAlerts();
    return this.mapMedication(item);
  }

  async importStockFromExcel(file?: Express.Multer.File) {
    if (!file?.buffer?.length) {
      throw new BadRequestException('Ajoutez un fichier Excel a importer');
    }

    const workbook = XLSX.read(file.buffer, {
      type: 'buffer',
      cellDates: true,
    });
    const firstSheet = workbook.SheetNames[0];

    if (!firstSheet) {
      throw new BadRequestException('Le fichier Excel ne contient aucune feuille');
    }

    const rows = XLSX.utils.sheet_to_json<unknown[]>(
      workbook.Sheets[firstSheet],
      {
        header: 1,
        defval: '',
        raw: false,
      },
    );
    const headerIndex = this.findStockHeaderRow(rows);

    if (headerIndex === -1) {
      throw new BadRequestException(
        'Colonnes introuvables. Le fichier doit contenir au minimum DESIGNATION et QTE.',
      );
    }

    const columns = this.buildStockColumnMap(rows[headerIndex]);
    if (columns.name === undefined) {
      throw new BadRequestException('La colonne DESIGNATION est obligatoire');
    }

    const result = {
      created: 0,
      updated: 0,
      skipped: 0,
      errors: [] as string[],
    };

    for (let index = headerIndex + 1; index < rows.length; index += 1) {
      const row = rows[index];
      const rowNumber = index + 1;
      const name = this.getExcelText(row, columns.name);

      if (!name) {
        result.skipped += 1;
        continue;
      }

      const quantity = this.parseExcelNumber(
        this.getExcelText(row, columns.quantity),
      );

      if (quantity === null) {
        result.skipped += 1;
        result.errors.push(`Ligne ${rowNumber}: quantite invalide`);
        continue;
      }

      const reference =
        this.getExcelText(row, columns.reference) || this.buildImportReference(name);
      const da1 = this.parseExcelNumber(this.getExcelText(row, columns.da1)) ?? 0;
      const da2 = this.parseExcelNumber(this.getExcelText(row, columns.da2)) ?? 0;
      const da3 = this.parseExcelNumber(this.getExcelText(row, columns.da3)) ?? 0;
      const da4 = this.parseExcelNumber(this.getExcelText(row, columns.da4)) ?? 0;
      const da5 = this.parseExcelNumber(this.getExcelText(row, columns.da5)) ?? 0;
      const calculatedReste = Math.max(0, quantity - da1 - da2 - da3 - da4 - da5);
      const reste =
        this.parseExcelNumber(this.getExcelText(row, columns.reste)) ??
        calculatedReste;
      const minQuantity =
        this.parseExcelNumber(this.getExcelText(row, columns.minQuantity)) ?? 0;
      const expiresAt = this.getExcelText(row, columns.expiresAt);

      const data = {
        stockNumber: this.getExcelText(row, columns.stockNumber) || null,
        name,
        reference,
        category: this.getExcelText(row, columns.category) || 'Stock importé',
        unit: this.getExcelText(row, columns.unit) || 'unit',
        quantity,
        da1,
        da2,
        da3,
        da4,
        da5,
        reste,
        minQuantity,
        location: this.getExcelText(row, columns.location) || null,
        batch: this.getExcelText(row, columns.batch) || null,
        expiresAt: expiresAt ? this.parseOptionalDate(expiresAt) : null,
      };

      const existing = await this.prisma.medication.findUnique({
        where: { reference },
      });

      if (existing) {
        await this.prisma.medication.update({
          where: { id: existing.id },
          data,
        });
        result.updated += 1;
      } else {
        await this.prisma.medication.create({ data });
        result.created += 1;
      }
    }

    await this.notificationsService.checkMedicationAlerts();

    return {
      ...result,
      totalProcessed: result.created + result.updated,
    };
  }

  async updateMedication(id: string, dto: UpdateMedicationDto) {
    await this.ensureMedication(id);
    if (dto.quantity !== undefined) {
      throw new BadRequestException(
        'Utilisez un mouvement de stock pour modifier la quantite',
      );
    }
    const metadata = { ...dto };
    delete metadata.quantity;
    const item = await this.prisma.medication.update({
      where: { id },
      data: {
        ...metadata,
        expiresAt:
          dto.expiresAt === undefined
            ? undefined
            : this.parseOptionalDate(dto.expiresAt),
      },
    });

    await this.notificationsService.checkMedicationAlerts();
    return this.mapMedication(item);
  }

  async addStockDistribution(id: string, dto: AddStockDistributionDto) {
    const medication = await this.ensureMedication(id);

    if (dto.quantity > medication.reste) {
      throw new BadRequestException('Quantite DA superieure au reste disponible');
    }

    const currentSlotQuantity = medication[dto.slot] ?? 0;
    const item = await this.prisma.medication.update({
      where: { id },
      data: {
        [dto.slot]: currentSlotQuantity + dto.quantity,
        reste: Math.max(0, medication.reste - dto.quantity),
      },
    });

    await this.notificationsService.checkMedicationAlerts();
    return this.mapMedication(item);
  }

  async deleteMedication(id: string) {
    await this.ensureMedication(id);
    await this.prisma.medication.delete({ where: { id } });

    return { deleted: true };
  }

  async createStockMovement(
    dto: CreateStockMovementDto,
    performedById: string,
  ) {
    const medication = await this.ensureMedication(dto.medicationId);

    if (dto.quantity === 0) {
      throw new BadRequestException('La quantite doit etre differente de 0');
    }

    const movementQuantity =
      dto.type === StockMovementType.ADJUSTMENT
        ? dto.quantity
        : Math.abs(dto.quantity);
    const nextReste = this.getNextStockQuantity(
      medication.reste,
      dto.type,
      movementQuantity,
    );

    if (nextReste < 0) {
      throw new BadRequestException('Stock insuffisant pour cette sortie');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const movement = await tx.stockMovement.create({
        data: {
          type: dto.type,
          quantity: movementQuantity,
          note: dto.note,
          medicationId: dto.medicationId,
          performedById,
        },
        include: {
          medication: true,
          performedBy: true,
        },
      });
      const updatedMedication = await tx.medication.update({
        where: { id: dto.medicationId },
        data: {
          reste: nextReste,
          ...(dto.type === StockMovementType.IN
            ? { quantity: medication.quantity + movementQuantity }
            : {}),
        },
      });

      return { movement, updatedMedication };
    });

    await this.notificationsService.checkMedicationAlerts();

    return {
      movement: {
        id: result.movement.id,
        type: result.movement.type,
        quantity: result.movement.quantity,
        note: result.movement.note,
        item: result.movement.medication.name,
        user: `${result.movement.performedBy.firstName} ${result.movement.performedBy.lastName}`,
        date: result.movement.createdAt,
      },
      medication: this.mapMedication(result.updatedMedication),
    };
  }

  async listEmployees(search?: string) {
    const users = await this.prisma.user.findMany({
      where: {
        role: UserRole.MEMBER,
        ...(search
          ? {
              OR: [
                { firstName: { contains: search } },
                { lastName: { contains: search } },
                { email: { contains: search } },
                { department: { contains: search } },
                { staffRole: { contains: search } },
              ],
            }
          : {}),
      },
      orderBy: [{ status: 'asc' }, { firstName: 'asc' }],
    });

    return {
      summary: {
        total: users.length,
        active: users.filter((user) => user.status === MemberStatus.ACTIVE).length,
        inactive: users.filter((user) => user.status === MemberStatus.INACTIVE)
          .length,
        departments: new Set(users.map((user) => user.department).filter(Boolean))
          .size,
      },
      employees: users.map((user) => this.mapEmployee(user)),
    };
  }

  async createEmployee(dto: CreateEmployeeDto) {
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email.trim().toLowerCase(),
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: UserRole.MEMBER,
        phone: dto.phone,
        staffRole: dto.staffRole,
        department: dto.department,
        hireDate: this.parseOptionalDate(dto.hireDate),
        weeklyHours: dto.weeklyHours ?? 40,
        specialty: dto.specialty,
        city: dto.city,
        cin: dto.cin,
      },
    });

    return this.mapEmployee(user);
  }

  async updateEmployee(id: string, dto: UpdateEmployeeDto) {
    await this.ensureEmployee(id);
    const user = await this.prisma.user.update({
      where: { id },
      data: {
        ...dto,
        hireDate:
          dto.hireDate === undefined
            ? undefined
            : this.parseOptionalDate(dto.hireDate),
      },
    });

    return this.mapEmployee(user);
  }

  async deactivateEmployee(id: string) {
    await this.ensureEmployee(id);
    const user = await this.prisma.user.update({
      where: { id },
      data: { status: MemberStatus.INACTIVE },
    });

    return this.mapEmployee(user);
  }

  async listShifts(from?: string, to?: string) {
    const shifts = await this.prisma.shift.findMany({
      where: {
        ...(from || to
          ? {
              startsAt: {
                gte: this.parseOptionalDate(from),
                lte: this.parseOptionalDate(to),
              },
            }
          : {}),
      },
      include: { member: true },
      orderBy: { startsAt: 'asc' },
    });

    return {
      summary: {
        total: shifts.length,
        morning: shifts.filter((shift) => shift.type === 'MORNING').length,
        evening: shifts.filter((shift) => shift.type === 'EVENING').length,
        night: shifts.filter((shift) => shift.type === 'NIGHT').length,
        onCall: shifts.filter((shift) => shift.type === 'ON_CALL').length,
      },
      shifts: shifts.map((shift) => this.mapShift(shift)),
    };
  }

  async createShift(dto: CreateShiftDto) {
    await this.ensureEmployee(dto.memberId);
    const startsAt = this.parseRequiredDate(dto.startsAt);
    const endsAt = this.parseRequiredDate(dto.endsAt);

    if (endsAt <= startsAt) {
      throw new BadRequestException('La fin du shift doit etre apres le debut');
    }

    const shift = await this.prisma.shift.create({
      data: {
        type: dto.type,
        startsAt,
        endsAt,
        memberId: dto.memberId,
        note: dto.note,
      },
      include: { member: true },
    });

    return this.mapShift(shift);
  }

  async updateShift(id: string, dto: UpdateShiftDto) {
    const current = await this.ensureShift(id);
    if (dto.memberId) await this.ensureEmployee(dto.memberId);
    const startsAt =
      dto.startsAt === undefined
        ? current.startsAt
        : this.parseRequiredDate(dto.startsAt);
    const endsAt =
      dto.endsAt === undefined
        ? current.endsAt
        : this.parseRequiredDate(dto.endsAt);

    if (endsAt <= startsAt) {
      throw new BadRequestException('La fin du shift doit etre apres le debut');
    }

    const shift = await this.prisma.shift.update({
      where: { id },
      data: {
        type: dto.type,
        startsAt,
        endsAt,
        memberId: dto.memberId,
        note: dto.note,
      },
      include: { member: true },
    });

    return this.mapShift(shift);
  }

  async deleteShift(id: string) {
    await this.ensureShift(id);
    await this.prisma.shift.delete({ where: { id } });

    return { deleted: true };
  }

  async listCalendarEvents(year?: number) {
    const events = await this.prisma.medicalEvent.findMany({
      where: year
        ? {
            date: {
              gte: new Date(`${year}-01-01T00:00:00.000Z`),
              lte: new Date(`${year}-12-31T23:59:59.999Z`),
            },
          }
        : undefined,
      orderBy: { date: 'asc' },
    });

    return {
      summary: {
        total: events.length,
        highPriority: events.filter((event) => event.priority === 'Haute').length,
        categories: new Set(events.map((event) => event.category)).size,
      },
      events: events.map((event) => this.mapEvent(event)),
    };
  }

  async createCalendarEvent(dto: CreateMedicalEventDto) {
    const event = await this.prisma.medicalEvent.create({
      data: {
        title: dto.title,
        type: dto.type,
        category: dto.category,
        date: this.parseRequiredDate(dto.date),
        description: dto.description,
        location: dto.location,
        organizer: dto.organizer,
        targetAudience: dto.targetAudience,
        status: dto.status,
        priority: dto.priority,
        activities:
          dto.activities === undefined
            ? undefined
            : JSON.stringify(dto.activities),
        color: dto.color,
      },
    });

    return this.mapEvent(event);
  }

  async updateCalendarEvent(id: string, dto: UpdateMedicalEventDto) {
    await this.ensureEvent(id);
    const event = await this.prisma.medicalEvent.update({
      where: { id },
      data: this.toEventData(dto),
    });

    return this.mapEvent(event);
  }

  async deleteCalendarEvent(id: string) {
    await this.ensureEvent(id);
    await this.prisma.medicalEvent.delete({ where: { id } });

    return { deleted: true };
  }

  private async createMedicationRecord(dto: CreateMedicationDto) {
    try {
      return await this.prisma.medication.create({
        data: {
          stockNumber: dto.stockNumber?.trim() || null,
          name: dto.name.trim(),
          reference: dto.reference?.trim() || null,
          category: dto.category?.trim() || null,
          unit: dto.unit?.trim() || 'unit',
          quantity: dto.quantity,
          da1: dto.da1 ?? 0,
          da2: dto.da2 ?? 0,
          da3: dto.da3 ?? 0,
          da4: dto.da4 ?? 0,
          da5: dto.da5 ?? 0,
          reste:
            dto.reste ??
            Math.max(
              0,
              dto.quantity -
                (dto.da1 ?? 0) -
                (dto.da2 ?? 0) -
                (dto.da3 ?? 0) -
                (dto.da4 ?? 0) -
                (dto.da5 ?? 0),
            ),
          minQuantity: dto.minQuantity ?? 0,
          location: dto.location?.trim() || null,
          batch: dto.batch?.trim() || null,
          expiresAt: this.parseOptionalDate(dto.expiresAt),
        },
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new BadRequestException('Cette reference existe deja dans le stock');
      }
      throw error;
    }
  }

  private findStockHeaderRow(rows: unknown[][]) {
    return rows.findIndex((row, index) => {
      if (index > 12) return false;
      const normalized = row.map((cell) => this.normalizeHeader(String(cell)));
      return (
        normalized.some((cell) => this.isNameHeader(cell)) &&
        normalized.some((cell) => this.isQuantityHeader(cell))
      );
    });
  }

  private buildStockColumnMap(row: unknown[]) {
    const map: {
      name?: number;
      quantity?: number;
      stockNumber?: number;
      da1?: number;
      da2?: number;
      da3?: number;
      da4?: number;
      da5?: number;
      reste?: number;
      reference?: number;
      category?: number;
      unit?: number;
      minQuantity?: number;
      location?: number;
      batch?: number;
      expiresAt?: number;
    } = {};

    row.forEach((cell, index) => {
      const header = this.normalizeHeader(String(cell));
      if (this.isNameHeader(header)) map.name = index;
      if (this.isQuantityHeader(header)) map.quantity = index;
      if (['N', 'NO', 'NUMERO'].includes(header)) map.stockNumber = index;
      if (header === 'DA1') map.da1 = index;
      if (header === 'DA2') map.da2 = index;
      if (header === 'DA3') map.da3 = index;
      if (header === 'DA4') map.da4 = index;
      if (header === 'DA5') map.da5 = index;
      if (['RESTE', 'REST', 'RESTANT'].includes(header)) map.reste = index;
      if (['REFERENCE', 'REF'].includes(header)) {
        map.reference = index;
      }
      if (['CATEGORIE', 'CATEGORY', 'FAMILLE', 'TYPE'].includes(header)) {
        map.category = index;
      }
      if (['UNITE', 'UNIT', 'U'].includes(header)) map.unit = index;
      if (['MIN', 'MINIMUM', 'SEUIL', 'SEUILALERTE'].includes(header)) {
        map.minQuantity = index;
      }
      if (['LOCALISATION', 'EMPLACEMENT', 'LIEU', 'RANGEMENT'].includes(header)) {
        map.location = index;
      }
      if (['LOT', 'BATCH', 'NLOT', 'NUMEROLOT'].includes(header)) {
        map.batch = index;
      }
      if (
        [
          'EXPIRATION',
          'DATEEXPIRATION',
          'PEREMPTION',
          'DATEPEREMPTION',
          'DLU',
        ].includes(header)
      ) {
        map.expiresAt = index;
      }
    });

    return map;
  }

  private isNameHeader(header: string) {
    return ['DESIGNATION', 'PRODUIT', 'NOM', 'ARTICLE', 'MEDICAMENT'].includes(
      header,
    );
  }

  private isQuantityHeader(header: string) {
    return ['QUANTITE', 'QTE', 'QTY', 'STOCK', 'TOTAL'].includes(header);
  }

  private normalizeHeader(value: string) {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase();
  }

  private getExcelText(row: unknown[], index?: number) {
    if (index === undefined) return '';
    const value = row[index];
    if (value === null || value === undefined) return '';
    return String(value).trim();
  }

  private parseExcelNumber(value: string) {
    if (!value || value === '-') return null;
    const normalized = value.replace(/\s/g, '').replace(',', '.');
    const numeric = Number(normalized);

    if (!Number.isFinite(numeric)) return null;
    return Math.max(0, Math.trunc(numeric));
  }

  private buildImportReference(name: string) {
    const slug = this.normalizeHeader(name).slice(0, 48) || 'ARTICLE';
    return `XLS-${slug}`;
  }

  private buildStockSummary(items: Array<{ quantity: number; reste: number; minQuantity: number; expiresAt: Date | null }>) {
    return {
      total: items.length,
      lowStock: items.filter((item) => item.reste <= item.minQuantity).length,
      expiringSoon: items.filter((item) => this.isExpiringSoon(item.expiresAt))
        .length,
      ok: items.filter(
        (item) =>
          item.reste > item.minQuantity && !this.isExpiringSoon(item.expiresAt),
      ).length,
    };
  }

  private mapMedication(item: {
    id: string;
    stockNumber: string | null;
    name: string;
    reference: string | null;
    category: string | null;
    unit: string;
    quantity: number;
    da1: number;
    da2: number;
    da3: number;
    da4: number;
    da5: number;
    reste: number;
    minQuantity: number;
    location: string | null;
    batch: string | null;
    expiresAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      ...item,
      status: this.getStockStatus(item.reste, item.minQuantity, item.expiresAt),
    };
  }

  private mapEmployee(user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    status: MemberStatus;
    phone: string | null;
    staffRole: string | null;
    department: string | null;
    hireDate: Date | null;
    weeklyHours: number;
    specialty: string | null;
    city: string | null;
    cin: string | null;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: user.id,
      name: `${user.firstName} ${user.lastName}`,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.staffRole,
      department: user.department,
      hireDate: user.hireDate,
      status: user.status,
      hours: `${user.weeklyHours}h`,
      weeklyHours: user.weeklyHours,
      initials: `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`,
      specialty: user.specialty,
      ville: user.city,
      cin: user.cin,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private mapShift(shift: {
    id: string;
    type: string;
    startsAt: Date;
    endsAt: Date;
    note: string | null;
    member: {
      id: string;
      firstName: string;
      lastName: string;
      staffRole: string | null;
      department: string | null;
    };
  }) {
    return {
      id: shift.id,
      type: shift.type,
      label: this.getShiftLabel(shift.type),
      startsAt: shift.startsAt,
      endsAt: shift.endsAt,
      note: shift.note,
      member: {
        id: shift.member.id,
        name: `${shift.member.firstName} ${shift.member.lastName}`,
        role: shift.member.staffRole,
        department: shift.member.department,
        initials: `${shift.member.firstName.charAt(0)}${shift.member.lastName.charAt(0)}`,
      },
    };
  }

  private mapEvent(event: {
    id: string;
    title: string;
    type: string;
    category: string;
    description: string | null;
    date: Date;
    location: string | null;
    organizer: string | null;
    targetAudience: string | null;
    status: string;
    priority: string;
    activities: string;
    color: string | null;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      ...event,
      year: event.date.getFullYear(),
      activities: this.parseActivities(event.activities),
    };
  }

  private getStockStatus(
    quantity: number,
    minQuantity: number,
    expiresAt: Date | null,
  ) {
    if (quantity <= minQuantity) return 'LOW_STOCK';
    if (this.isExpiringSoon(expiresAt)) return 'EXPIRING_SOON';
    return 'OK';
  }

  private isExpiringSoon(expiresAt: Date | null) {
    if (!expiresAt) return false;
    const now = Date.now();
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;

    return expiresAt.getTime() >= now && expiresAt.getTime() <= now + thirtyDays;
  }

  private getNextStockQuantity(
    currentQuantity: number,
    type: StockMovementType,
    quantity: number,
  ) {
    if (type === StockMovementType.IN)
      return currentQuantity + Math.abs(quantity);
    if (type === StockMovementType.OUT)
      return currentQuantity - Math.abs(quantity);
    return currentQuantity + quantity;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  }

  private getStringField(source: Record<string, unknown>, keys: string[]) {
    for (const key of keys) {
      const value = source[key];
      if (typeof value === 'string' && value.trim()) return value.trim();
      if (typeof value === 'number') return String(value);
    }
    return '';
  }

  private getShiftLabel(type: string) {
    if (type === 'MORNING') return 'Matin';
    if (type === 'EVENING') return 'Apres-midi';
    if (type === 'NIGHT') return 'Nuit';
    return 'Astreinte';
  }

  private toEventData(dto: CreateMedicalEventDto | UpdateMedicalEventDto) {
    return {
      title: dto.title,
      type: dto.type,
      category: dto.category,
      description: dto.description,
      date: dto.date === undefined ? undefined : this.parseRequiredDate(dto.date),
      location: dto.location,
      organizer: dto.organizer,
      targetAudience: dto.targetAudience,
      status: dto.status,
      priority: dto.priority,
      activities:
        dto.activities === undefined ? undefined : JSON.stringify(dto.activities),
      color: dto.color,
    };
  }

  private parseActivities(value: string) {
    try {
      return JSON.parse(value) as string[];
    } catch {
      return [];
    }
  }

  private parseOptionalDate(value?: string | null) {
    if (!value) return undefined;
    return this.parseRequiredDate(value);
  }

  private parseRequiredDate(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(`Date invalide: ${value}`);
    }

    return date;
  }

  private async ensureMedication(id: string) {
    const item = await this.prisma.medication.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Medication introuvable');
    return item;
  }

  private async ensureEmployee(id: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, role: UserRole.MEMBER },
    });
    if (!user) throw new NotFoundException('Employe introuvable');
    return user;
  }

  private async ensureShift(id: string) {
    const shift = await this.prisma.shift.findUnique({ where: { id } });
    if (!shift) throw new NotFoundException('Shift introuvable');
    return shift;
  }

  private async ensureEvent(id: string) {
    const event = await this.prisma.medicalEvent.findUnique({ where: { id } });
    if (!event) throw new NotFoundException('Evenement introuvable');
    return event;
  }

}
