import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class ConnexionDto {
  @ApiPropertyOptional({ description: 'Email ou identifiant du compte.' })
  @Transform(({ value, obj }) =>
    typeof value === 'string' && value.trim() ? value.trim() : obj?.login?.trim?.() ?? '',
  )
  @IsString()
  @IsNotEmpty()
  identifiant!: string;

  @ApiPropertyOptional({ description: 'Alias compatible pour identifiant.' })
  @IsOptional()
  @IsString()
  login?: string;

  @ApiProperty()
  @Transform(({ value }) => (typeof value === 'string' ? value : ''))
  @IsString()
  @MinLength(8)
  motDePasse!: string;
}
