import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ConnexionDto {
  @ApiProperty()
  @IsString()
  identifiant!: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  motDePasse!: string;
}
