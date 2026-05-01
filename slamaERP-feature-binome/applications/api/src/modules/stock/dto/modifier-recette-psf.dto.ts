import { ApiPropertyOptional } from '@nestjs/swagger';
import { UniteStock } from '@prisma/client';
import { IsEnum, IsNumberString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class ModifierRecettePsfDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  codePsf?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  codeMatiere?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  quantiteMatiereParUnitePsf?: string;

  @ApiPropertyOptional({ enum: UniteStock })
  @IsOptional()
  @IsEnum(UniteStock)
  unite?: UniteStock;
}
