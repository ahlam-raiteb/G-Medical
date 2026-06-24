import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ShiftType } from '@prisma/client';

export class CreateShiftDto {
  @IsEnum(ShiftType)
  type: ShiftType;

  @IsString()
  startsAt: string;

  @IsString()
  endsAt: string;

  @IsString()
  memberId: string;

  @IsOptional()
  @IsString()
  note?: string;
}

export class UpdateShiftDto {
  @IsOptional()
  @IsEnum(ShiftType)
  type?: ShiftType;

  @IsOptional()
  @IsString()
  startsAt?: string;

  @IsOptional()
  @IsString()
  endsAt?: string;

  @IsOptional()
  @IsString()
  memberId?: string;

  @IsOptional()
  @IsString()
  note?: string;
}
