import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumberString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class TransformerVersPsfDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  codePsf!: string;

  @ApiProperty()
  @IsNumberString()
  quantitePsfProduite!: string;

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
