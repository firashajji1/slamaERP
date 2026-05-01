import { TauxTvaArticle } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class LigneDocumentVenteDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  articleCode?: string;

  @ApiProperty()
  @IsString()
  designation!: string;

  @ApiProperty()
  quantite!: string;

  @ApiProperty()
  prixUnitaireHt!: string;

  @ApiProperty({ enum: TauxTvaArticle })
  @IsEnum(TauxTvaArticle)
  tauxTva!: TauxTvaArticle;

  @ApiPropertyOptional()
  @IsOptional()
  ordre?: number;
}
