import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsDate, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';

import { LigneBonCommandeAchatDto } from './ligne-bon-commande-achat.dto';

export class ModifierBonCommandeAchatDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fournisseurCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dateCommande?: Date;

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

  @ApiPropertyOptional({ type: [LigneBonCommandeAchatDto] })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => LigneBonCommandeAchatDto)
  lignes?: LigneBonCommandeAchatDto[];
}
