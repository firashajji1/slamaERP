import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TypeElementStock } from '@prisma/client';
import { IsEnum, IsNumberString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class EnregistrerMouvementStockDto {
  @ApiProperty({ enum: TypeElementStock })
  @IsEnum(TypeElementStock)
  typeElement!: TypeElementStock;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  codeElement!: string;

  @ApiProperty()
  @IsNumberString()
  quantite!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  motif?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  reference?: string;
}
