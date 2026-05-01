import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumberString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class ModifierRecettePfDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  codePf?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  codePsf?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  quantitePsfParUnitePf?: string;
}
