import { ApiPropertyOptional } from '@nestjs/swagger';
import { UniteStock } from '@prisma/client';
import { IsBoolean, IsEnum, IsNumberString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class ModifierMatierePremiereDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  nom?: string;

  @ApiPropertyOptional({ enum: UniteStock })
  @IsOptional()
  @IsEnum(UniteStock)
  unite?: UniteStock;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  seuilAlerte?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  actif?: boolean;
}
