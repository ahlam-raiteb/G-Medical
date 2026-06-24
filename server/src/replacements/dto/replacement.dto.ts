import { ReplacementStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateReplacementDto {
  @IsString()
  shiftId: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class ReviewReplacementDto {
  @IsEnum(ReplacementStatus)
  status: ReplacementStatus;
}
