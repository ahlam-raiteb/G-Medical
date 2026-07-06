import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuthGuard } from '../auth/guards/auth.guard';
import type { AuthenticatedRequest } from '../auth/guards/auth.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateStockMovementDto } from '../admin/dto/stock.dto';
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

  @Get('students/badge/:badge')
  lookupStudentByBadge(@Param('badge') badge: string) {
    return this.memberService.lookupStudentByBadge(badge);
  }

  @Post('stock/movements')
  createStockMovement(
    @Body() dto: CreateStockMovementDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.memberService.createStockMovement(dto, request.user.sub);
  }

  @Get('events')
  events() {
    return this.memberService.getEvents();
  }
}
