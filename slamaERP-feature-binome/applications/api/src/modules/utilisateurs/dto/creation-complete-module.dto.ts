import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
  ValidateNested,
} from 'class-validator';

class EmployeModuleDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  prenom!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  nom!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  matricule!: string;

  @ApiProperty()
  @IsEmail()
  emailProfessionnel!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  telephone?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  departement!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  poste!: string;
}

class CompteUtilisateurModuleDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  identifiant!: string;

  @ApiProperty()
  @IsEmail()
  email!: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  motDePasseTemporaire!: string;
}

class AffectationModuleDto {
  @ApiProperty()
  @IsUUID()
  moduleMetierId!: string;

  @ApiProperty()
  @IsUUID()
  roleModuleId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  roleGlobalId?: string;
}

class OptionsCreationCompteModuleDto {
  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  creerNotificationBienvenue?: boolean;
}

export class CreationCompleteModuleDto {
  @ApiProperty({ type: EmployeModuleDto })
  @ValidateNested()
  @Type(() => EmployeModuleDto)
  employe!: EmployeModuleDto;

  @ApiProperty({ type: CompteUtilisateurModuleDto })
  @ValidateNested()
  @Type(() => CompteUtilisateurModuleDto)
  compte!: CompteUtilisateurModuleDto;

  @ApiProperty({ type: AffectationModuleDto })
  @ValidateNested()
  @Type(() => AffectationModuleDto)
  affectation!: AffectationModuleDto;

  @ApiPropertyOptional({ type: OptionsCreationCompteModuleDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => OptionsCreationCompteModuleDto)
  options?: OptionsCreationCompteModuleDto;
}
