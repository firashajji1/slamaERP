import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { StatutAbsence, TypeAbsence } from '@prisma/client';
import { IsBoolean, IsDateString, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreerAbsenceDto {
  @ApiProperty()
  @IsUUID()
  employeId!: string;

  @ApiProperty({ enum: TypeAbsence })
  @IsEnum(TypeAbsence)
  typeAbsence!: TypeAbsence;

  @ApiPropertyOptional({ enum: StatutAbsence, default: StatutAbsence.EN_ATTENTE })
  @IsOptional()
  @IsEnum(StatutAbsence)
  statut?: StatutAbsence;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  estCongeMaladie?: boolean;

  @ApiProperty()
  @IsDateString()
  dateDebut!: string;

  @ApiProperty()
  @IsDateString()
  dateFin!: string;

  @ApiProperty()
  @IsString()
  motif!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commentaire?: string;
}
