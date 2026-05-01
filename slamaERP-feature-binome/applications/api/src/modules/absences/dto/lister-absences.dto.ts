import { ApiPropertyOptional } from '@nestjs/swagger';
import { StatutAbsence, TypeAbsence } from '@prisma/client';
import { IsDateString, IsEnum, IsOptional, IsUUID } from 'class-validator';

import { PaginationDto } from '../../../commun/dto/pagination.dto';

export class ListerAbsencesDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  employeId?: string;

  @ApiPropertyOptional({ enum: TypeAbsence })
  @IsOptional()
  @IsEnum(TypeAbsence)
  typeAbsence?: TypeAbsence;

  @ApiPropertyOptional({ enum: StatutAbsence })
  @IsOptional()
  @IsEnum(StatutAbsence)
  statut?: StatutAbsence;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dateDebut?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dateFin?: string;
}
