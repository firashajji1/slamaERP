import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { PermissionsUneParmi } from '../../commun/decorateurs/permissions.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { CreerBonCommandeAchatDto } from './dto/creer-bon-commande-achat.dto';
import { CreerBonReceptionAchatDto } from './dto/creer-bon-reception-achat.dto';
import { CreerFournisseurDto } from './dto/creer-fournisseur.dto';
import { ListerBonsCommandeAchatDto } from './dto/lister-bons-commande-achat.dto';
import { ListerBonsReceptionAchatDto } from './dto/lister-bons-reception-achat.dto';
import { ListerFournisseursDto } from './dto/lister-fournisseurs.dto';
import { ModifierBonCommandeAchatDto } from './dto/modifier-bon-commande-achat.dto';
import { ModifierBonReceptionAchatDto } from './dto/modifier-bon-reception-achat.dto';
import { ModifierFournisseurDto } from './dto/modifier-fournisseur.dto';
import { AchatsService } from './achats.service';
import { FournisseursImportService } from './fournisseurs-import.service';

@ApiTags('achats')
@ApiBearerAuth()
@Controller('achats')
export class AchatsController {
  constructor(
    private readonly achatsService: AchatsService,
    private readonly fournisseursImportService: FournisseursImportService,
  ) {}

  @Get('dashboard')
  @Permissions('achats.lecture')
  dashboard() {
    return this.achatsService.dashboard();
  }

  @Get('fournisseurs')
  @Permissions('achats.lecture')
  listerFournisseurs(@Query() query: ListerFournisseursDto) {
    return this.achatsService.listerFournisseurs(query);
  }

  @Get('fournisseurs/:code')
  @Permissions('achats.lecture')
  detailFournisseur(@Param('code') code: string) {
    return this.achatsService.detailFournisseur(code);
  }

  @Post('fournisseurs')
  @Permissions('achats.creation')
  creerFournisseur(@Body() dto: CreerFournisseurDto) {
    return this.achatsService.creerFournisseur(dto);
  }

  @Patch('fournisseurs/:code')
  @Permissions('achats.modification')
  modifierFournisseur(@Param('code') code: string, @Body() dto: ModifierFournisseurDto) {
    return this.achatsService.modifierFournisseur(code, dto);
  }

  @Delete('fournisseurs/:code')
  @Permissions('achats.suppression')
  supprimerFournisseur(@Param('code') code: string) {
    return this.achatsService.supprimerFournisseur(code);
  }

  @Post('fournisseurs/import/preview')
  @Permissions('achats.creation')
  @UseInterceptors(FileInterceptor('file'))
  previewImportFournisseurs(@UploadedFile() file: Express.Multer.File) {
    return this.fournisseursImportService.preview(file);
  }

  @Post('fournisseurs/import/confirm')
  @Permissions('achats.creation')
  @UseInterceptors(FileInterceptor('file'))
  confirmImportFournisseurs(
    @UploadedFile() file: Express.Multer.File,
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @UtilisateurCourant('sub') utilisateurId: string,
  ) {
    return this.fournisseursImportService.confirm(file, entrepriseId, utilisateurId);
  }

  @Get('commandes')
  @Permissions('achats.lecture')
  listerBonsCommande(@Query() query: ListerBonsCommandeAchatDto) {
    return this.achatsService.listerBonsCommande(query);
  }

  @Get('commandes/:numero')
  @Permissions('achats.lecture')
  detailBonCommande(@Param('numero') numero: string) {
    return this.achatsService.detailBonCommande(numero);
  }

  @Post('commandes')
  @Permissions('achats.creation')
  creerBonCommande(@Body() dto: CreerBonCommandeAchatDto, @UtilisateurCourant('sub') utilisateurId: string) {
    return this.achatsService.creerBonCommande(dto, utilisateurId);
  }

  @Patch('commandes/:numero')
  @Permissions('achats.modification')
  modifierBonCommande(@Param('numero') numero: string, @Body() dto: ModifierBonCommandeAchatDto) {
    return this.achatsService.modifierBonCommande(numero, dto);
  }

  @Post('commandes/:numero/valider')
  @Permissions('achats.validation')
  validerBonCommande(@Param('numero') numero: string) {
    return this.achatsService.validerBonCommande(numero);
  }

  @Post('commandes/:numero/annuler')
  @Permissions('achats.validation')
  annulerBonCommande(@Param('numero') numero: string) {
    return this.achatsService.annulerBonCommande(numero);
  }

  @Get('receptions')
  @PermissionsUneParmi('achats.lecture', 'achats.reception')
  listerBonsReception(@Query() query: ListerBonsReceptionAchatDto) {
    return this.achatsService.listerBonsReception(query);
  }

  @Get('receptions/:numero')
  @PermissionsUneParmi('achats.lecture', 'achats.reception')
  detailBonReception(@Param('numero') numero: string) {
    return this.achatsService.detailBonReception(numero);
  }

  @Post('receptions')
  @Permissions('achats.reception')
  creerBonReception(
    @Body() dto: CreerBonReceptionAchatDto,
    @UtilisateurCourant('sub') utilisateurId: string,
  ) {
    return this.achatsService.creerBonReception(dto, utilisateurId);
  }

  @Patch('receptions/:numero')
  @Permissions('achats.reception')
  modifierBonReception(@Param('numero') numero: string, @Body() dto: ModifierBonReceptionAchatDto) {
    return this.achatsService.modifierBonReception(numero, dto);
  }

  @Post('receptions/:numero/valider')
  @PermissionsUneParmi('achats.reception', 'achats.validation')
  validerBonReception(
    @Param('numero') numero: string,
    @UtilisateurCourant('sub') utilisateurId: string,
  ) {
    return this.achatsService.validerBonReception(numero, utilisateurId);
  }

  @Post('receptions/:numero/annuler')
  @PermissionsUneParmi('achats.reception', 'achats.validation')
  annulerBonReception(@Param('numero') numero: string) {
    return this.achatsService.annulerBonReception(numero);
  }

  @Post('commandes/:numero/creer-reception')
  @Permissions('achats.reception')
  creerReceptionDepuisCommande(
    @Param('numero') numero: string,
    @UtilisateurCourant('sub') utilisateurId: string,
  ) {
    return this.achatsService.creerReceptionDepuisCommande(numero, utilisateurId);
  }
}
