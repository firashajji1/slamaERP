import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ChangementMotDePasseDto {
  @ApiProperty()
  @IsString()
  motDePasseActuel!: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  nouveauMotDePasse!: string;
}
