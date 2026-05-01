import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsDate, IsEnum, IsOptional, IsString, Max, Min } from 'class-validator';

import { StatutBonReceptionAchat } from '@prisma/client';

export class ListerBonsReceptionAchatDto {
  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ default: 20 })
  @Type(() => Number)
  @Min(1)
  @Max(100)
  limite = 20;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recherche?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fournisseurCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bonCommandeNumero?: string;

  @ApiPropertyOptional({ enum: StatutBonReceptionAchat })
  @IsOptional()
  @IsEnum(StatutBonReceptionAchat)
  statut?: StatutBonReceptionAchat;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  @IsDate()
  dateDebut?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  @IsDate()
  dateFin?: Date;
}
