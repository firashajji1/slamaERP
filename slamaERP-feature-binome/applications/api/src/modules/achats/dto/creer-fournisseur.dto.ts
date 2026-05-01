import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsNumberString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreerFournisseurDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  codeFournisseur!: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  nom!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(160)
  nomEntreprise?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  matriculeFiscal?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  rib?: string;

  @ApiProperty()
  @IsString()
  @MinLength(6)
  @MaxLength(30)
  telephone!: string;

  @ApiProperty()
  @IsEmail()
  @MaxLength(255)
  email!: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  adresse!: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  ville!: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  pays!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  plafondCredit?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  soldeCourant?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  actif?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
