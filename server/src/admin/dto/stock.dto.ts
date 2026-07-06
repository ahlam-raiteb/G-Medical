import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
  IsIn,
} from 'class-validator';
import { StockMovementType } from '@prisma/client';

export class CreateMedicationDto {
  @IsOptional()
  @IsString()
  stockNumber?: string;

  @IsString()
  @MinLength(2)
  name: string;

  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsInt()
  @Min(0)
  quantity: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  da1?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  da2?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  da3?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  da4?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  da5?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  reste?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  minQuantity?: number;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  batch?: string;

  @IsOptional()
  @IsString()
  expiresAt?: string;
}

export class UpdateMedicationDto {
  @IsOptional()
  @IsString()
  stockNumber?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  quantity?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  da1?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  da2?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  da3?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  da4?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  da5?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  reste?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  minQuantity?: number;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  batch?: string;

  @IsOptional()
  @IsString()
  expiresAt?: string;
}

export class CreateStockMovementDto {
  @IsEnum(StockMovementType)
  type: StockMovementType;

  @IsInt()
  quantity: number;

  @IsString()
  medicationId: string;

  @IsOptional()
  @IsString()
  note?: string;
}

export class AddStockDistributionDto {
  @IsIn(['da1', 'da2', 'da3', 'da4', 'da5'])
  slot: 'da1' | 'da2' | 'da3' | 'da4' | 'da5';

  @IsInt()
  @Min(1)
  quantity: number;
}
