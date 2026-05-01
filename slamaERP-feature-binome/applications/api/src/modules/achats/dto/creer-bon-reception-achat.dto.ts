import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsDate, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';

import { LigneBonReceptionAchatDto } from './ligne-bon-reception-achat.dto';

export class CreerBonReceptionAchatDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  numero?: string;

  @ApiProperty()
  @IsString()
  @MaxLength(50)
  fournisseurCode!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  bonCommandeNumero?: string;

  @ApiProperty()
  @Type(() => Date)
  @IsDate()
  dateReception!: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  commentaire?: string;

  @ApiProperty({ type: [LigneBonReceptionAchatDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => LigneBonReceptionAchatDto)
  lignes!: LigneBonReceptionAchatDto[];
}
