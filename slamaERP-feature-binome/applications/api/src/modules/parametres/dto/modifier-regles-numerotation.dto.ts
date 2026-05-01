import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsInt, IsOptional, IsString, Min, ValidateNested } from 'class-validator';

class RegleNumerotationItemDto {
  @IsString()
  codeDocument!: string;

  @IsOptional()
  @IsString()
  prefixe?: string;

  @IsOptional()
  @IsBoolean()
  inclureAnnee?: boolean;

  @IsOptional()
  @IsString()
  separateur?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sequenceActuelle?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  longueurSequence?: number;

  @IsOptional()
  @IsBoolean()
  actif?: boolean;
}

export class ModifierReglesNumerotationDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RegleNumerotationItemDto)
  items!: RegleNumerotationItemDto[];
}
