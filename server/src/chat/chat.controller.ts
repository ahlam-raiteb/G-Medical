import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard';
import type { AuthenticatedRequest } from '../auth/guards/auth.guard';
import { ChatService } from './chat.service';
import { CreateChatMessageDto } from './dto/chat-message.dto';

@Controller('chat')
@UseGuards(AuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('rooms')
  rooms() {
    return this.chatService.listRooms();
  }

  @Get('messages')
  list(
    @Query('room') room?: string,
    @Query('limit') limit?: string,
  ) {
    return this.chatService.list(room, limit ? Number(limit) : 50);
  }

  @Post('messages')
  create(
    @Body() dto: CreateChatMessageDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.chatService.create(dto, request.user.sub);
  }
}
