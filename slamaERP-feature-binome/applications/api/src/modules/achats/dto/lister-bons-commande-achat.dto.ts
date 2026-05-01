import { ApiPropertyOptional } from '@nestjs/swagger';
import { StatutBonCommandeAchat } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';

import { PaginationDto } from '../../../commun/dto/pagination.dto';

export class ListerBonsCommandeAchatDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fournisseurCode?: string;

  @ApiPropertyOptional({ enum: StatutBonCommandeAchat })
  @IsOptional()
  @IsEnum(StatutBonCommandeAchat)
  statut?: StatutBonCommandeAchat;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  dateDebut?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  dateFin?: Date;
}
