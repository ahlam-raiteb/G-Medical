import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { StockMovementType } from '@prisma/client';
import { CreateStockMovementDto } from '../admin/dto/stock.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MemberService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  getShifts(memberId: string) {
    return this.prisma.shift.findMany({
      where: { memberId },
      orderBy: { startsAt: 'asc' },
      take: 60,
    });
  }

  getStock(search?: string) {
    return this.prisma.medication.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search } },
              { reference: { contains: search } },
              { category: { contains: search } },
            ],
          }
        : undefined,
      select: {
        id: true,
        stockNumber: true,
        name: true,
        reference: true,
        category: true,
        unit: true,
        quantity: true,
        da1: true,
        da2: true,
        da3: true,
        da4: true,
        da5: true,
        reste: true,
        minQuantity: true,
        location: true,
        expiresAt: true,
      },
      orderBy: { name: 'asc' },
      take: 200,
    });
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

  async createStockMovement(dto: CreateStockMovementDto, performedById: string) {
    if (dto.type !== StockMovementType.OUT) {
      throw new BadRequestException('Les membres peuvent uniquement enregistrer une sortie de stock');
    }

    const medication = await this.ensureMedication(dto.medicationId);
    const movementQuantity = Math.abs(dto.quantity);

    if (movementQuantity <= 0) {
      throw new BadRequestException('La quantité doit être supérieure à 0');
    }

    const nextReste = medication.reste - movementQuantity;
    if (nextReste < 0) {
      throw new BadRequestException('Stock insuffisant pour cette sortie');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const movement = await tx.stockMovement.create({
        data: {
          type: StockMovementType.OUT,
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
        data: { reste: nextReste },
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
      medication: result.updatedMedication,
    };
  }

  getEvents() {
    return this.prisma.medicalEvent.findMany({
      where: { date: { gte: new Date() } },
      orderBy: { date: 'asc' },
      take: 50,
    });
  }

  private async ensureMedication(id: string) {
    const item = await this.prisma.medication.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Medication introuvable');
    return item;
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
}
