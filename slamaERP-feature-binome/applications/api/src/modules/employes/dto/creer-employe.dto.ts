import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { StatutEmploye } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsDateString, IsEmail, IsEnum, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class CreerEmployeDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  matricule!: string;

  @ApiProperty()
  @IsString()
  prenom!: string;

  @ApiProperty()
  @IsString()
  nom!: string;

  @ApiProperty()
  @IsString()
  poste!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  emailProfessionnel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  telephone?: string;

  @ApiPropertyOptional({ enum: StatutEmploye, default: StatutEmploye.ACTIF })
  @IsOptional()
  @IsEnum(StatutEmploye)
  statutEmploye?: StatutEmploye;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dateEmbauche?: string;

  @ApiPropertyOptional({ required: false })
  @IsOptional()
  @IsUUID()
  utilisateurId?: string;

  @ApiPropertyOptional({ required: false })
  @IsOptional()
  @IsUUID()
  departementId?: string;
}
