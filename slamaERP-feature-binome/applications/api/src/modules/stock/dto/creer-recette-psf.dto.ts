import { ApiProperty } from '@nestjs/swagger';
import { UniteStock } from '@prisma/client';
import { IsEnum, IsNumberString, IsString, MaxLength, MinLength } from 'class-validator';

export class CreerRecettePsfDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  codePsf!: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  codeMatiere!: string;

  @ApiProperty()
  @IsNumberString()
  quantiteMatiereParUnitePsf!: string;

  @ApiProperty({ enum: UniteStock })
  @IsEnum(UniteStock)
  unite!: UniteStock;
}
