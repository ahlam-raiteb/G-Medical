import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AuthService } from '../auth/auth.service';
import { TokenPayload } from '../auth/types/auth.types';
import { PrismaService } from '../prisma/prisma.service';

type SocketUser = TokenPayload & {
  name: string;
  email: string;
  roleLabel: string | null;
};

type AuthedSocket = Socket & {
  user?: SocketUser;
  chatRooms?: Set<string>;
};

@WebSocketGateway({
  cors: {
    origin: true,
    credentials: true,
  },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  async handleConnection(client: AuthedSocket) {
    const token =
      typeof client.handshake.auth?.token === 'string'
        ? client.handshake.auth.token
        : undefined;

    if (!token) {
      client.disconnect(true);
      return;
    }

    const user = this.authService.verifyToken(token);
    if (!user) {
      client.disconnect(true);
      return;
    }

    const profile = await this.prisma.user.findUnique({
      where: { id: user.sub },
      select: {
        email: true,
        firstName: true,
        lastName: true,
        staffRole: true,
      },
    });

    if (!profile) {
      client.disconnect(true);
      return;
    }

    client.user = {
      ...user,
      email: profile.email,
      name: `${profile.firstName} ${profile.lastName}`,
      roleLabel: profile.staffRole,
    };
    client.data.user = client.user;
    client.chatRooms ??= new Set();
    void client.join(`user:${user.sub}`);
    void client.join(`role:${user.role}`);
    void client.join('broadcast');

    for (const room of client.chatRooms) {
      void this.emitPresence(room);
    }
  }

  handleDisconnect(client: AuthedSocket) {
    for (const room of client.chatRooms ?? []) {
      this.emitPresence(room);
    }
  }

  @SubscribeMessage('notification:join')
  join(@ConnectedSocket() client: AuthedSocket) {
    return {
      ok: Boolean(client.user),
      userId: client.user?.sub,
      role: client.user?.role,
    };
  }

  @SubscribeMessage('chat:join')
  joinChat(
    @MessageBody() room: string | undefined,
    @ConnectedSocket() client: AuthedSocket,
  ) {
    const safeRoom = room?.trim() || 'general';
    void client.join(`chat:${safeRoom}`);
    client.chatRooms ??= new Set();
    client.chatRooms?.add(safeRoom);
    void this.emitPresence(safeRoom);
    return { ok: true, room: safeRoom };
  }

  emitNotification(notification: {
    targetUserId?: string | null;
    targetRole?: string | null;
    [key: string]: unknown;
  }) {
    if (notification.targetUserId) {
      this.server
        .to(`user:${notification.targetUserId}`)
        .emit('notification:new', notification);
      return;
    }

    if (notification.targetRole) {
      this.server
        .to(`role:${notification.targetRole}`)
        .emit('notification:new', notification);
      return;
    }

    this.server.to('broadcast').emit('notification:new', notification);
  }

  emitChatMessage(room: string, message: unknown) {
    this.server.to(`chat:${room}`).emit('chat:message', message);
  }

  async emitPresence(room: string) {
    const sockets = await this.server.in(`chat:${room}`).fetchSockets();
    const users = new Map<string, SocketUser>();

    for (const socket of sockets) {
      const user = socket.data.user as SocketUser | undefined;
      if (user) users.set(user.sub, user);
    }

    this.server.to(`chat:${room}`).emit('presence:list', {
      room,
      users: [...users.values()].map((user) => ({
        id: user.sub,
        name: user.name,
        role: user.role,
        roleLabel: user.roleLabel,
      })),
    });
  }
}
