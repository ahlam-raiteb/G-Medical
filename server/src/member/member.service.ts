import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MemberService {
  constructor(private readonly prisma: PrismaService) {}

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
        name: true,
        reference: true,
        category: true,
        unit: true,
        quantity: true,
        minQuantity: true,
        location: true,
        expiresAt: true,
      },
      orderBy: { name: 'asc' },
      take: 200,
    });
  }

  getEvents() {
    return this.prisma.medicalEvent.findMany({
      where: { date: { gte: new Date() } },
      orderBy: { date: 'asc' },
      take: 50,
    });
  }
}
