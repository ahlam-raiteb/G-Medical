import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { CreateChatMessageDto } from './dto/chat-message.dto';

@Injectable()
export class ChatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsGateway: NotificationsGateway,
  ) {}

  list(room = 'general', limit = 50) {
    return this.prisma.chatMessage.findMany({
      where: { room },
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            staffRole: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: Math.min(Math.max(limit, 1), 100),
    });
  }

  async create(dto: CreateChatMessageDto, senderId: string) {
    const message = await this.prisma.chatMessage.create({
      data: {
        body: dto.body.trim(),
        room: dto.room?.trim() || 'general',
        senderId,
      },
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            staffRole: true,
          },
        },
      },
    });
    this.notificationsGateway.emitChatMessage(message.room, message);
    return message;
  }
}
