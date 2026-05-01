import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsDate, IsOptional, IsString, MaxLength, MinLength, ValidateNested } from 'class-validator';

import { LigneBonCommandeAchatDto } from './ligne-bon-commande-achat.dto';

export class CreerBonCommandeAchatDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(30)
  numero?: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  fournisseurCode!: string;

  @ApiProperty()
  @Type(() => Date)
  @IsDate()
  dateCommande!: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dateLivraisonPrevue?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  commentaire?: string;

  @ApiProperty({ type: [LigneBonCommandeAchatDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => LigneBonCommandeAchatDto)
  lignes!: LigneBonCommandeAchatDto[];
}
