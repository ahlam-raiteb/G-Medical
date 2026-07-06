import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TokenPayload } from '../auth/types/auth.types';
import { CreateTaskDto, UpdateTaskDto } from './dto/task.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  list(user: TokenPayload) {
    return this.prisma.task.findMany({
      where:
        user.role === UserRole.ADMIN
          ? undefined
          : { assignedToId: user.sub },
      include: {
        assignedTo: {
          select: { id: true, firstName: true, lastName: true },
        },
        createdBy: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
      orderBy: [{ status: 'asc' }, { dueDate: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async create(dto: CreateTaskDto, userId: string) {
    if (dto.assignedToId) await this.ensureMember(dto.assignedToId);

    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        dueDate: this.parseOptionalDate(dto.dueDate),
        assignedToId: dto.assignedToId,
        createdById: userId,
      },
    });
  }

  async update(id: string, dto: UpdateTaskDto, user: TokenPayload) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Tache introuvable');

    if (
      user.role !== UserRole.ADMIN &&
      (task.assignedToId !== user.sub ||
        dto.title !== undefined ||
        dto.description !== undefined ||
        dto.dueDate !== undefined ||
        dto.assignedToId !== undefined)
    ) {
      throw new ForbiddenException(
        'Un membre peut uniquement modifier le statut de sa tache',
      );
    }

    if (dto.assignedToId) await this.ensureMember(dto.assignedToId);

    return this.prisma.task.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        dueDate:
          dto.dueDate === undefined
            ? undefined
            : this.parseOptionalDate(dto.dueDate),
        assignedToId: dto.assignedToId,
      },
    });
  }

  async remove(id: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Tache introuvable');
    await this.prisma.task.delete({ where: { id } });
    return { deleted: true };
  }

  private async ensureMember(id: string) {
    const member = await this.prisma.user.findFirst({
      where: { id, role: UserRole.MEMBER, status: 'ACTIVE' },
    });
    if (!member) throw new NotFoundException('Membre introuvable');
  }

  private parseOptionalDate(value?: string) {
    if (!value) return undefined;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Date invalide');
    }
    return date;
  }
}
