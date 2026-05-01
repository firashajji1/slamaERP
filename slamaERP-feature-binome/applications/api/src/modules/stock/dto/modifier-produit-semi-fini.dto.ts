import { ApiPropertyOptional } from '@nestjs/swagger';
import { UniteStock } from '@prisma/client';
import { IsBoolean, IsEnum, IsNumberString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class ModifierProduitSemiFiniDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  designation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  prix?: string;

  @ApiPropertyOptional({ enum: UniteStock })
  @IsOptional()
  @IsEnum(UniteStock)
  uniteStock?: UniteStock;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  actif?: boolean;
}
