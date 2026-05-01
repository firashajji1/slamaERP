import { ApiProperty } from '@nestjs/swagger';
import { IsNumberString, IsString, MaxLength, MinLength } from 'class-validator';

export class CreerRecettePfDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  codePf!: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  codePsf!: string;

  @ApiProperty()
  @IsNumberString()
  quantitePsfParUnitePf!: string;
}
