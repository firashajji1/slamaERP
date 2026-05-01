import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TypeArticle, TypeStockSource, TauxTvaArticle, UniteStock } from '@prisma/client';
import { IsBoolean, IsEnum, IsNumberString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreerArticleDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  codeArticle!: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  designation!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  familleArticleCode?: string;

  @ApiProperty({ enum: TypeArticle })
  @IsEnum(TypeArticle)
  typeArticle!: TypeArticle;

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
  @IsNumberString()
  prixAchatHt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  prixVenteHt?: string;

  @ApiPropertyOptional({ enum: TauxTvaArticle })
  @IsOptional()
  @IsEnum(TauxTvaArticle)
  tauxTva?: TauxTvaArticle;

  @ApiProperty({ enum: UniteStock })
  @IsEnum(UniteStock)
  unite!: UniteStock;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  seuilAlerte?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  actif?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  disponible?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;
}
