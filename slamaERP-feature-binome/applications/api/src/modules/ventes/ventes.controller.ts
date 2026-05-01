import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Permissions, PermissionsUneParmi } from '../../commun/decorateurs/permissions.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { CreerClientVenteDto, ListerClientsVenteDto, ModifierClientVenteDto } from './dto/client-vente.dto';
import {
  CreerAvoirVenteDto,
  CreerCommandeVenteDto,
  CreerDevisVenteDto,
  CreerEncaissementClientDto,
  CreerFactureVenteDto,
  CreerLivraisonVenteDto,
  ListerDocumentsVenteDto,
  ModifierCommandeVenteDto,
  ModifierDevisVenteDto,
  ModifierFactureVenteDto,
  ModifierLivraisonVenteDto,
} from './dto/document-vente.dto';
import { VentesService } from './ventes.service';

@ApiTags('ventes')
@ApiBearerAuth()
@Controller('ventes')
export class VentesController {
  constructor(private readonly ventesService: VentesService) {}

  @Get()
  @Permissions('ventes.lecture')
  dashboard(@UtilisateurCourant('entrepriseId') entrepriseId: string) {
    return this.ventesService.dashboard(entrepriseId);
  }

  @Get('clients')
  @Permissions('ventes.lecture')
  listerClients(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Query() query: ListerClientsVenteDto) {
    return this.ventesService.listerClients(entrepriseId, query);
  }

  @Get('clients/:codeClient')
  @Permissions('ventes.lecture')
  detailClient(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Param('codeClient') codeClient: string) {
    return this.ventesService.detailClient(entrepriseId, codeClient);
  }

  @Post('clients')
  @Permissions('ventes.creation')
  creerClient(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Body() dto: CreerClientVenteDto) {
    return this.ventesService.creerClient(entrepriseId, dto);
  }

  @Patch('clients/:codeClient')
  @Permissions('ventes.modification')
  modifierClient(
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @Param('codeClient') codeClient: string,
    @Body() dto: ModifierClientVenteDto,
  ) {
    return this.ventesService.modifierClient(entrepriseId, codeClient, dto);
  }

  @Delete('clients/:codeClient')
  @Permissions('ventes.suppression')
  supprimerClient(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Param('codeClient') codeClient: string) {
    return this.ventesService.supprimerClient(entrepriseId, codeClient);
  }

  @Get('devis')
  @Permissions('ventes.lecture')
  listerDevis(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Query() query: ListerDocumentsVenteDto) {
    return this.ventesService.listerDevis(entrepriseId, query);
  }

  @Get('devis/:numero')
  @Permissions('ventes.lecture')
  detailDevis(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Param('numero') numero: string) {
    return this.ventesService.detailDevis(entrepriseId, numero);
  }

  @Post('devis')
  @Permissions('ventes.creation')
  creerDevis(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Body() dto: CreerDevisVenteDto) {
    return this.ventesService.creerDevis(entrepriseId, dto);
  }

  @Patch('devis/:numero')
  @Permissions('ventes.modification')
  modifierDevis(
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @Param('numero') numero: string,
    @Body() dto: ModifierDevisVenteDto,
  ) {
    return this.ventesService.modifierDevis(entrepriseId, numero, dto);
  }

  @Post('devis/:numero/valider')
  @Permissions('ventes.validation')
  validerDevis(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Param('numero') numero: string) {
    return this.ventesService.validerDevis(entrepriseId, numero);
  }

  @Post('devis/:numero/annuler')
  @Permissions('ventes.validation')
  annulerDevis(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Param('numero') numero: string) {
    return this.ventesService.annulerDevis(entrepriseId, numero);
  }

  @Get('commandes')
  @PermissionsUneParmi('ventes.lecture', 'ventes.validation')
  listerCommandes(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Query() query: ListerDocumentsVenteDto) {
    return this.ventesService.listerCommandes(entrepriseId, query);
  }

  @Get('commandes/:numero')
  @PermissionsUneParmi('ventes.lecture', 'ventes.validation')
  detailCommande(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Param('numero') numero: string) {
    return this.ventesService.detailCommande(entrepriseId, numero);
  }

  @Post('commandes')
  @Permissions('ventes.creation')
  creerCommande(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Body() dto: CreerCommandeVenteDto) {
    return this.ventesService.creerCommande(entrepriseId, dto);
  }

  @Patch('commandes/:numero')
  @Permissions('ventes.modification')
  modifierCommande(
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @Param('numero') numero: string,
    @Body() dto: ModifierCommandeVenteDto,
  ) {
    return this.ventesService.modifierCommande(entrepriseId, numero, dto);
  }

  @Post('commandes/:numero/valider')
  @Permissions('ventes.validation')
  validerCommande(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Param('numero') numero: string) {
    return this.ventesService.validerCommande(entrepriseId, numero);
  }

  @Post('commandes/:numero/annuler')
  @Permissions('ventes.validation')
  annulerCommande(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Param('numero') numero: string) {
    return this.ventesService.annulerCommande(entrepriseId, numero);
  }

  @Get('livraisons')
  @PermissionsUneParmi('ventes.lecture', 'ventes.livraison')
  listerLivraisons(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Query() query: ListerDocumentsVenteDto) {
    return this.ventesService.listerLivraisons(entrepriseId, query);
  }

  @Get('livraisons/:numero')
  @PermissionsUneParmi('ventes.lecture', 'ventes.livraison')
  detailLivraison(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Param('numero') numero: string) {
    return this.ventesService.detailLivraison(entrepriseId, numero);
  }

  @Post('livraisons')
  @Permissions('ventes.livraison')
  creerLivraison(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Body() dto: CreerLivraisonVenteDto) {
    return this.ventesService.creerLivraison(entrepriseId, dto);
  }

  @Patch('livraisons/:numero')
  @Permissions('ventes.livraison')
  modifierLivraison(
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @Param('numero') numero: string,
    @Body() dto: ModifierLivraisonVenteDto,
  ) {
    return this.ventesService.modifierLivraison(entrepriseId, numero, dto);
  }

  @Post('livraisons/:numero/valider')
  @PermissionsUneParmi('ventes.livraison', 'ventes.validation')
  validerLivraison(
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @Param('numero') numero: string,
    @UtilisateurCourant('sub') utilisateurId: string,
  ) {
    return this.ventesService.validerLivraison(entrepriseId, numero, utilisateurId);
  }

  @Get('factures')
  @PermissionsUneParmi('ventes.lecture', 'ventes.facturation')
  listerFactures(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Query() query: ListerDocumentsVenteDto) {
    return this.ventesService.listerFactures(entrepriseId, query);
  }

  @Get('factures/:numero')
  @PermissionsUneParmi('ventes.lecture', 'ventes.facturation')
  detailFacture(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Param('numero') numero: string) {
    return this.ventesService.detailFacture(entrepriseId, numero);
  }

  @Post('factures')
  @Permissions('ventes.facturation')
  creerFacture(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Body() dto: CreerFactureVenteDto) {
    return this.ventesService.creerFacture(entrepriseId, dto);
  }

  @Patch('factures/:numero')
  @Permissions('ventes.facturation')
  modifierFacture(
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @Param('numero') numero: string,
    @Body() dto: ModifierFactureVenteDto,
  ) {
    return this.ventesService.modifierFacture(entrepriseId, numero, dto);
  }

  @Post('factures/:numero/valider')
  @PermissionsUneParmi('ventes.facturation', 'ventes.validation')
  validerFacture(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Param('numero') numero: string) {
    return this.ventesService.validerFacture(entrepriseId, numero);
  }

  @Post('factures/:numero/annuler')
  @PermissionsUneParmi('ventes.facturation', 'ventes.validation')
  annulerFacture(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Param('numero') numero: string) {
    return this.ventesService.annulerFacture(entrepriseId, numero);
  }

  @Get('avoirs')
  @Permissions('ventes.lecture')
  listerAvoirs(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Query() query: ListerDocumentsVenteDto) {
    return this.ventesService.listerAvoirs(entrepriseId, query);
  }

  @Post('avoirs')
  @Permissions('ventes.facturation')
  creerAvoir(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Body() dto: CreerAvoirVenteDto) {
    return this.ventesService.creerAvoir(entrepriseId, dto);
  }

  @Get('encaissements')
  @PermissionsUneParmi('ventes.lecture', 'ventes.encaissement')
  listerEncaissements(@UtilisateurCourant('entrepriseId') entrepriseId: string, @Query() query: ListerDocumentsVenteDto) {
    return this.ventesService.listerEncaissements(entrepriseId, query);
  }

  @Post('encaissements')
  @Permissions('ventes.encaissement')
  creerEncaissement(
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @UtilisateurCourant('sub') utilisateurId: string,
    @Body() dto: CreerEncaissementClientDto,
  ) {
    return this.ventesService.creerEncaissement(entrepriseId, utilisateurId, dto);
  }
}
