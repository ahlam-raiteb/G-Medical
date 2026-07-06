import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TokenPayload } from '../auth/types/auth.types';
import { NotificationsGateway } from './notifications.gateway';

const EXPIRY_WARNING_DAYS = 30;
const CHECK_INTERVAL_MS = 5 * 60 * 1000;

@Injectable()
export class NotificationsService implements OnModuleInit {
  private readonly logger = new Logger(NotificationsService.name);
  private interval?: NodeJS.Timeout;

  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: NotificationsGateway,
  ) {}

  onModuleInit() {
    void this.checkMedicationAlerts();
    this.interval = setInterval(() => {
      void this.checkMedicationAlerts();
    }, CHECK_INTERVAL_MS);
    this.interval.unref?.();
  }

  async list(user: TokenPayload) {
    const notifications = await this.prisma.notification.findMany({
      where: {
        OR: [
          { targetUserId: user.sub },
          { targetRole: user.role },
          { targetUserId: null, targetRole: null },
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return notifications;
  }

  async markRead(id: string, user: TokenPayload) {
    const notification = await this.prisma.notification.findFirst({
      where: {
        id,
        OR: [
          { targetUserId: user.sub },
          { targetRole: user.role },
          { targetUserId: null, targetRole: null },
        ],
      },
    });

    if (!notification) return { updated: false };

    await this.prisma.notification.update({
      where: { id },
      data: { readAt: new Date() },
    });

    return { updated: true };
  }

  async checkMedicationAlerts() {
    const medications = await this.prisma.medication.findMany();
    const now = new Date();
    const expiryLimit = new Date(
      now.getTime() + EXPIRY_WARNING_DAYS * 24 * 60 * 60 * 1000,
    );

    let createdOrUpdated = 0;

    for (const medication of medications) {
      const remainingStock = medication.reste;

      if (remainingStock <= medication.minQuantity) {
        await this.upsertAndEmit({
          fingerprint: `stock-low:${medication.id}`,
          title: `Stock bas: ${medication.name}`,
          body: `${remainingStock} ${medication.unit} restant(s). Seuil minimum: ${medication.minQuantity}.`,
          type: 'STOCK_LOW',
          severity: 'WARNING',
          medicationId: medication.id,
          targetRole: UserRole.ADMIN,
        });
        await this.upsertAndEmit({
          fingerprint: `staff-stock-low:${medication.id}`,
          title: `Stock bas: ${medication.name}`,
          body: `${remainingStock} ${medication.unit} restant(s). Prévenir l'administration si besoin.`,
          type: 'STOCK_LOW',
          severity: 'WARNING',
          medicationId: medication.id,
          targetRole: UserRole.MEMBER,
        });
        createdOrUpdated += 2;
      }

      if (medication.expiresAt && medication.expiresAt < now) {
        await this.upsertAndEmit({
          fingerprint: `stock-expired:${medication.id}`,
          title: `Médicament expiré: ${medication.name}`,
          body: `Date d'expiration: ${medication.expiresAt.toLocaleDateString('fr-FR')}. Retirer du stock utilisable.`,
          type: 'STOCK_EXPIRED',
          severity: 'CRITICAL',
          medicationId: medication.id,
          targetRole: UserRole.ADMIN,
        });
        createdOrUpdated += 1;
      } else if (
        medication.expiresAt &&
        medication.expiresAt >= now &&
        medication.expiresAt <= expiryLimit
      ) {
        await this.upsertAndEmit({
          fingerprint: `stock-expiring:${medication.id}`,
          title: `Expiration proche: ${medication.name}`,
          body: `Expire le ${medication.expiresAt.toLocaleDateString('fr-FR')}.`,
          type: 'STOCK_EXPIRING',
          severity: 'WARNING',
          medicationId: medication.id,
          targetRole: UserRole.ADMIN,
        });
        createdOrUpdated += 1;
      }
    }

    if (createdOrUpdated > 0) {
      this.logger.log(`Medication alert check produced ${createdOrUpdated} alert(s)`);
    }
  }

  async upsertAndEmit(input: {
    fingerprint: string;
    title: string;
    body: string;
    type: string;
    severity: string;
    targetRole?: UserRole;
    targetUserId?: string;
    medicationId?: string;
  }) {
    const notification = await this.prisma.notification.upsert({
      where: { fingerprint: input.fingerprint },
      update: {
        title: input.title,
        body: input.body,
        severity: input.severity,
        readAt: null,
      },
      create: input,
    });

    this.gateway.emitNotification(notification);
    return notification;
  }
}
