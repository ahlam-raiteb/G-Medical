import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuthGuard } from '../auth/guards/auth.guard';
import type { AuthenticatedRequest } from '../auth/guards/auth.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import {
  CreateReplacementDto,
  ReviewReplacementDto,
} from './dto/replacement.dto';
import { ReplacementsService } from './replacements.service';

@Controller('replacements')
@UseGuards(AuthGuard, RolesGuard)
export class ReplacementsController {
  constructor(private readonly replacementsService: ReplacementsService) {}

  @Get()
  list(@Req() request: AuthenticatedRequest) {
    return this.replacementsService.list(request.user);
  }

  @Post()
  @Roles(UserRole.MEMBER)
  create(
    @Body() dto: CreateReplacementDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.replacementsService.create(dto, request.user.sub);
  }

  @Patch(':id/review')
  @Roles(UserRole.ADMIN)
  review(
    @Param('id') id: string,
    @Body() dto: ReviewReplacementDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.replacementsService.review(id, dto, request.user.sub);
  }

  @Patch(':id/cancel')
  @Roles(UserRole.MEMBER)
  cancel(@Param('id') id: string, @Req() request: AuthenticatedRequest) {
    return this.replacementsService.cancel(id, request.user.sub);
  }
}
