import { ApiPropertyOptional } from '@nestjs/swagger';
import { TauxTvaArticle } from '@prisma/client';
import { IsEnum, IsNumberString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class LigneBonCommandeAchatDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  designation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  articleCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  quantite?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  prixUnitaireHt?: string;

  @ApiPropertyOptional({ enum: TauxTvaArticle })
  @IsOptional()
  @IsEnum(TauxTvaArticle)
  tauxTva?: TauxTvaArticle;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  ordre?: string;
}
