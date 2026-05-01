import { ApiPropertyOptional } from '@nestjs/swagger';
import { TauxTvaArticle, TypeStockSource } from '@prisma/client';
import {
  IsEnum,
  IsNumberString,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class LigneBonReceptionAchatDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  articleCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  designation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  quantiteCommandee?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  quantiteDejaRecue?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  quantiteRecue?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  prixUnitaireHt?: string;

  @ApiPropertyOptional({ enum: TauxTvaArticle })
  @IsOptional()
  @IsEnum(TauxTvaArticle)
  tauxTva?: TauxTvaArticle;

  @ApiPropertyOptional({ enum: TypeStockSource })
  @IsOptional()
  @IsEnum(TypeStockSource)
  typeStockSource?: TypeStockSource;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  codeStockSource?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNumberString()
  ordre?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  ligneCommandeId?: string;
}
