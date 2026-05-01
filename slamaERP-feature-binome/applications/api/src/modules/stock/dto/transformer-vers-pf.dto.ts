import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumberString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class TransformerVersPfDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  codePf!: string;

  @ApiProperty()
  @IsNumberString()
  quantitePfProduite!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  reference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  commentaire?: string;
}
