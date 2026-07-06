import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ReplacementStatus, UserRole } from '@prisma/client';
import { TokenPayload } from '../auth/types/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateReplacementDto,
  ReviewReplacementDto,
} from './dto/replacement.dto';

@Injectable()
export class ReplacementsService {
  constructor(private readonly prisma: PrismaService) {}

  list(user: TokenPayload) {
    return this.prisma.replacementRequest.findMany({
      where:
        user.role === UserRole.ADMIN
          ? undefined
          : { requesterId: user.sub },
      include: {
        shift: true,
        requester: {
          select: { id: true, firstName: true, lastName: true },
        },
        approver: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreateReplacementDto, requesterId: string) {
    const shift = await this.prisma.shift.findUnique({
      where: { id: dto.shiftId },
    });

    if (!shift) throw new NotFoundException('Shift introuvable');
    if (shift.memberId !== requesterId) {
      throw new ForbiddenException(
        'Vous pouvez demander un remplacement uniquement pour votre shift',
      );
    }
    if (shift.startsAt <= new Date()) {
      throw new BadRequestException(
        'Un remplacement doit etre demande avant le debut du shift',
      );
    }

    const pending = await this.prisma.replacementRequest.findFirst({
      where: {
        shiftId: dto.shiftId,
        requesterId,
        status: ReplacementStatus.PENDING,
      },
    });
    if (pending) {
      throw new BadRequestException(
        'Une demande est deja en attente pour ce shift',
      );
    }

    return this.prisma.replacementRequest.create({
      data: {
        shiftId: dto.shiftId,
        requesterId,
        reason: dto.reason,
      },
    });
  }

  async review(
    id: string,
    dto: ReviewReplacementDto,
    approverId: string,
  ) {
    if (
      dto.status !== ReplacementStatus.APPROVED &&
      dto.status !== ReplacementStatus.REJECTED
    ) {
      throw new BadRequestException(
        'Le statut doit etre APPROVED ou REJECTED',
      );
    }

    const request = await this.prisma.replacementRequest.findUnique({
      where: { id },
    });
    if (!request) throw new NotFoundException('Demande introuvable');
    if (request.status !== ReplacementStatus.PENDING) {
      throw new BadRequestException('Cette demande a deja ete traitee');
    }

    return this.prisma.replacementRequest.update({
      where: { id },
      data: { status: dto.status, approverId },
    });
  }

  async cancel(id: string, requesterId: string) {
    const request = await this.prisma.replacementRequest.findUnique({
      where: { id },
    });
    if (!request) throw new NotFoundException('Demande introuvable');
    if (request.requesterId !== requesterId) {
      throw new ForbiddenException('Cette demande ne vous appartient pas');
    }
    if (request.status !== ReplacementStatus.PENDING) {
      throw new BadRequestException(
        'Seule une demande en attente peut etre annulee',
      );
    }

    return this.prisma.replacementRequest.update({
      where: { id },
      data: { status: ReplacementStatus.CANCELLED },
    });
  }
}
