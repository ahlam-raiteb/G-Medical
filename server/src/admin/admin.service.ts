import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MemberStatus, StockMovementType, UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import {
  CreateMedicalEventDto,
  UpdateMedicalEventDto,
} from './dto/calendar.dto';
import { CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';
import { CreateShiftDto, UpdateShiftDto } from './dto/shift.dto';
import {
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

  async createMedication(dto: CreateMedicationDto) {
    const item = await this.prisma.medication.create({
      data: {
        name: dto.name,
        reference: dto.reference,
        category: dto.category,
        unit: dto.unit ?? 'unit',
        quantity: dto.quantity,
        minQuantity: dto.minQuantity ?? 0,
        location: dto.location,
        batch: dto.batch,
        expiresAt: this.parseOptionalDate(dto.expiresAt),
      },
    });

    await this.notificationsService.checkMedicationAlerts();
    return this.mapMedication(item);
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
    const nextQuantity = this.getNextStockQuantity(
      medication.quantity,
      dto.type,
      movementQuantity,
    );

    if (nextQuantity < 0) {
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
        data: { quantity: nextQuantity },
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

  private buildStockSummary(items: Array<{ quantity: number; minQuantity: number; expiresAt: Date | null }>) {
    return {
      total: items.length,
      lowStock: items.filter((item) => item.quantity <= item.minQuantity).length,
      expiringSoon: items.filter((item) => this.isExpiringSoon(item.expiresAt))
        .length,
      ok: items.filter(
        (item) =>
          item.quantity > item.minQuantity && !this.isExpiringSoon(item.expiresAt),
      ).length,
    };
  }

  private mapMedication(item: {
    id: string;
    name: string;
    reference: string | null;
    category: string | null;
    unit: string;
    quantity: number;
    minQuantity: number;
    location: string | null;
    batch: string | null;
    expiresAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      ...item,
      status: this.getStockStatus(item.quantity, item.minQuantity, item.expiresAt),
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
