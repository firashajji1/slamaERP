import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UniteStock } from '@prisma/client';
import { IsBoolean, IsEnum, IsNumberString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreerMatierePremiereDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  code!: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  nom!: string;

  @ApiProperty({ enum: UniteStock })
  @IsEnum(UniteStock)
  unite!: UniteStock;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  stockQuantite?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumberString()
  seuilAlerte?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  actif?: boolean;
}
