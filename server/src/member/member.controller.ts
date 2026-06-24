import {
  Controller,
  Get,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { MemberService } from './member.service';

@Controller('member')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.MEMBER)
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @Get('shifts')
  shifts(@Req() request: AuthenticatedRequest) {
    return this.memberService.getShifts(request.user.sub);
  }

  @Get('stock')
  stock(@Query('search') search?: string) {
    return this.memberService.getStock(search);
  }

  @Get('events')
  events() {
    return this.memberService.getEvents();
  }
}
