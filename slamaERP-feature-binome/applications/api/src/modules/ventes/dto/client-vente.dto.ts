import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsEmail, IsNumber, IsOptional, IsString, Min } from 'class-validator';

import { PaginationDto } from '../../../commun/dto/pagination.dto';

export class ListerClientsVenteDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  actif?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ville?: string;
}

export class CreerClientVenteDto {
  @ApiProperty()
  @IsString()
  codeClient!: string;

  @ApiProperty()
  @IsString()
  nom!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nomEntreprise?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  matriculeFiscal?: string;

  @ApiProperty()
  @IsString()
  telephone!: string;

  @ApiProperty()
  @IsEmail()
  email!: string;

  @ApiProperty()
  @IsString()
  adresse!: string;

  @ApiProperty()
  @IsString()
  ville!: string;

  @ApiProperty()
  @IsString()
  pays!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  plafondCredit?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  soldeCourant?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  actif?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class ModifierClientVenteDto extends PartialType(CreerClientVenteDto) {}
