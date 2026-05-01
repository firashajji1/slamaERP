import {
  ModeEncaissementClient,
  StatutAvoirVente,
  StatutBonLivraisonVente,
  StatutCommandeVente,
  StatutDevisVente,
  StatutFactureVente,
} from '@prisma/client';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { PaginationDto } from '../../../commun/dto/pagination.dto';
import { LigneDocumentVenteDto } from './ligne-document-vente.dto';

export class ListerDocumentsVenteDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  clientCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  statut?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dateDebut?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dateFin?: string;
}

export class CreerDevisVenteDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  numero?: string;

  @ApiProperty()
  @IsString()
  clientCode!: string;

  @ApiProperty()
  @IsDateString()
  dateDocument!: string;

  @ApiPropertyOptional({ enum: StatutDevisVente })
  @IsOptional()
  @IsEnum(StatutDevisVente)
  statut?: StatutDevisVente;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commentaire?: string;

  @ApiProperty({ type: [LigneDocumentVenteDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LigneDocumentVenteDto)
  lignes!: LigneDocumentVenteDto[];
}

export class ModifierDevisVenteDto extends PartialType(CreerDevisVenteDto) {}

export class CreerCommandeVenteDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  numero?: string;

  @ApiProperty()
  @IsString()
  clientCode!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  devisNumero?: string;

  @ApiProperty()
  @IsDateString()
  dateDocument!: string;

  @ApiPropertyOptional({ enum: StatutCommandeVente })
  @IsOptional()
  @IsEnum(StatutCommandeVente)
  statut?: StatutCommandeVente;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commentaire?: string;

  @ApiProperty({ type: [LigneDocumentVenteDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LigneDocumentVenteDto)
  lignes!: LigneDocumentVenteDto[];
}

export class ModifierCommandeVenteDto extends PartialType(CreerCommandeVenteDto) {}

export class CreerLivraisonVenteDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  numero?: string;

  @ApiProperty()
  @IsString()
  clientCode!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commandeNumero?: string;

  @ApiProperty()
  @IsDateString()
  dateDocument!: string;

  @ApiPropertyOptional({ enum: StatutBonLivraisonVente })
  @IsOptional()
  @IsEnum(StatutBonLivraisonVente)
  statut?: StatutBonLivraisonVente;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commentaire?: string;

  @ApiProperty({ type: [LigneDocumentVenteDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LigneDocumentVenteDto)
  lignes!: LigneDocumentVenteDto[];
}

export class ModifierLivraisonVenteDto extends PartialType(CreerLivraisonVenteDto) {}

export class CreerFactureVenteDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  numero?: string;

  @ApiProperty()
  @IsString()
  clientCode!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commandeNumero?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  livraisonNumero?: string;

  @ApiProperty()
  @IsDateString()
  dateDocument!: string;

  @ApiPropertyOptional({ enum: StatutFactureVente })
  @IsOptional()
  @IsEnum(StatutFactureVente)
  statut?: StatutFactureVente;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commentaire?: string;

  @ApiProperty({ type: [LigneDocumentVenteDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LigneDocumentVenteDto)
  lignes!: LigneDocumentVenteDto[];
}

export class ModifierFactureVenteDto extends PartialType(CreerFactureVenteDto) {}

export class CreerAvoirVenteDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  numero?: string;

  @ApiProperty()
  @IsString()
  clientCode!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  factureNumero?: string;

  @ApiProperty()
  @IsDateString()
  dateDocument!: string;

  @ApiPropertyOptional({ enum: StatutAvoirVente })
  @IsOptional()
  @IsEnum(StatutAvoirVente)
  statut?: StatutAvoirVente;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commentaire?: string;

  @ApiProperty({ type: [LigneDocumentVenteDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LigneDocumentVenteDto)
  lignes!: LigneDocumentVenteDto[];
}

export class CreerEncaissementClientDto {
  @ApiProperty()
  @IsString()
  clientCode!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  factureNumero?: string;

  @ApiProperty({ enum: ModeEncaissementClient })
  @IsEnum(ModeEncaissementClient)
  modeEncaissement!: ModeEncaissementClient;

  @ApiProperty()
  montant!: string;

  @ApiProperty()
  @IsDateString()
  dateEncaissement!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  referencePaiement?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commentaire?: string;
}
