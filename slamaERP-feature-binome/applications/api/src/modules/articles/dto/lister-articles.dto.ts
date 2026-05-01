import { ApiPropertyOptional } from '@nestjs/swagger';
import { TypeArticle, TauxTvaArticle } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

import { PaginationDto } from '../../../commun/dto/pagination.dto';

export class ListerArticlesDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  familleArticleCode?: string;

  @ApiPropertyOptional({ enum: TypeArticle })
  @IsOptional()
  @IsEnum(TypeArticle)
  typeArticle?: TypeArticle;

  @ApiPropertyOptional({ enum: TauxTvaArticle })
  @IsOptional()
  @IsEnum(TauxTvaArticle)
  tauxTva?: TauxTvaArticle;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  actif?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  disponible?: string;
}
