import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

import { PaginationDto } from '../../../commun/dto/pagination.dto';
import { StatutEmploye } from '@prisma/client';

export class ListerEmployesDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  departementId?: string;

  @ApiPropertyOptional({ enum: StatutEmploye })
  @IsOptional()
  @IsEnum(StatutEmploye)
  statutEmploye?: StatutEmploye;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  actif?: string;
}
