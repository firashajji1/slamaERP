import { TauxTvaArticle } from '@prisma/client';
import { IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';

export class ModifierParametreEntrepriseDto {
  @IsOptional()
  @IsString()
  nomCommercial?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;

  @IsOptional()
  @IsString()
  adresse?: string;

  @IsOptional()
  @IsString()
  matriculeFiscal?: string;

  @IsOptional()
  @IsString()
  telephone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  devise?: string;

  @IsOptional()
  @IsEnum(TauxTvaArticle)
  tvaParDefaut?: TauxTvaArticle;
}
