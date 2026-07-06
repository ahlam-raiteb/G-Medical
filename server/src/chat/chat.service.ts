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

  async listRooms() {
    const rooms = await this.prisma.chatMessage.findMany({
      distinct: ['room'],
      select: { room: true },
      orderBy: { createdAt: 'desc' },
    });

    const seen = new Set<string>();
    return [{ room: 'general' }, ...rooms]
      .filter((item) => {
        const room = item.room || 'general';
        if (seen.has(room)) return false;
        seen.add(room);
        return true;
      })
      .map((item) => ({
        id: item.room || 'general',
        name: this.formatRoomName(item.room || 'general'),
      }));
  }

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

  private formatRoomName(room: string) {
    if (room === 'general') return 'Canal général';
    const label = room
      .replace(/^room-/, '')
      .replace(/-\d+$/, '')
      .replace(/-/g, ' ')
      .trim();
    if (!label) return 'Conversation';
    return label.charAt(0).toUpperCase() + label.slice(1);
  }
}
