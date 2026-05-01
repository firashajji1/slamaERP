import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsInt, IsOptional, IsString, Min, ValidateNested } from 'class-validator';

class ModePaiementDto {
  @IsString()
  code!: string;

  @IsString()
  libelle!: string;

  @IsOptional()
  @IsBoolean()
  actif?: boolean;
}

class BanqueDto {
  @IsString()
  code!: string;

  @IsString()
  nom!: string;

  @IsOptional()
  @IsString()
  rib?: string;

  @IsOptional()
  @IsBoolean()
  actif?: boolean;
}

class ConditionPaiementDto {
  @IsString()
  code!: string;

  @IsString()
  libelle!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  delaiJours!: number;

  @IsOptional()
  @IsBoolean()
  actif?: boolean;
}

export class ModifierParametresPaiementDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ModePaiementDto)
  modesPaiement?: ModePaiementDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BanqueDto)
  banques?: BanqueDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ConditionPaiementDto)
  conditionsPaiement?: ConditionPaiementDto[];
}
