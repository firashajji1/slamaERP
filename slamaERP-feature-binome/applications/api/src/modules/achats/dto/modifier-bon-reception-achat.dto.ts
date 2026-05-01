import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsDate, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';

import { LigneBonReceptionAchatDto } from './ligne-bon-reception-achat.dto';

export class ModifierBonReceptionAchatDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  fournisseurCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  bonCommandeNumero?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dateReception?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  commentaire?: string;

  @ApiPropertyOptional({ type: [LigneBonReceptionAchatDto] })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => LigneBonReceptionAchatDto)
  lignes?: LigneBonReceptionAchatDto[];
}
