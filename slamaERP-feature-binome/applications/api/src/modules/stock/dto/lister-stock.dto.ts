import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { TypeElementStock } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

import { PaginationDto } from '../../../commun/dto/pagination.dto';

export class ListerStockDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  codePsf?: string;
}

export class ListerRecettesPsfDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  codePsf?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  codeMatiere?: string;
}

export class ListerRecettesPfDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  codePf?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  codePsf?: string;
}

export class ListerMouvementsStockDto extends PaginationDto {
  @ApiPropertyOptional({ enum: TypeElementStock })
  @IsOptional()
  @IsEnum(TypeElementStock)
  typeElement?: TypeElementStock;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  codeElement?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  dateDebut?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  dateFin?: Date;
}
