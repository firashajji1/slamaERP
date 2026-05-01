import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { CreerMatierePremiereDto } from './dto/creer-matiere-premiere.dto';
import { CreerRecettePfDto } from './dto/creer-recette-pf.dto';
import { CreerRecettePsfDto } from './dto/creer-recette-psf.dto';
import { CreerProduitFiniDto } from './dto/creer-produit-fini.dto';
import { CreerProduitSemiFiniDto } from './dto/creer-produit-semi-fini.dto';
import { EnregistrerMouvementStockDto } from './dto/enregistrer-mouvement-stock.dto';
import { ListerMouvementsStockDto, ListerRecettesPfDto, ListerRecettesPsfDto, ListerStockDto } from './dto/lister-stock.dto';
import { ModifierMatierePremiereDto } from './dto/modifier-matiere-premiere.dto';
import { ModifierRecettePfDto } from './dto/modifier-recette-pf.dto';
import { ModifierRecettePsfDto } from './dto/modifier-recette-psf.dto';
import { ModifierProduitFiniDto } from './dto/modifier-produit-fini.dto';
import { ModifierProduitSemiFiniDto } from './dto/modifier-produit-semi-fini.dto';
import { TransformerVersPfDto } from './dto/transformer-vers-pf.dto';
import { TransformerVersPsfDto } from './dto/transformer-vers-psf.dto';
import { StockImportService } from './stock-import.service';
import { StockService } from './stock.service';

@ApiTags('stock')
@ApiBearerAuth()
@Controller('stock')
export class StockController {
  constructor(
    private readonly stockService: StockService,
    private readonly stockImportService: StockImportService,
  ) {}

  @Get('dashboard')
  @Permissions('stock.lecture')
  dashboard() {
    return this.stockService.dashboard();
  }

  @Get('matieres')
  @Permissions('stock.lecture')
  listerMatieres(@Query() query: ListerStockDto) {
    return this.stockService.listerMatieres(query);
  }

  @Get('psf')
  @Permissions('stock.lecture')
  listerPsf(@Query() query: ListerStockDto) {
    return this.stockService.listerPsf(query);
  }

  @Get('psf/:code')
  @Permissions('stock.lecture')
  detailPsf(@Param('code') code: string) {
    return this.stockService.detailPsf(code);
  }

  @Get('pf')
  @Permissions('stock.lecture')
  listerPf(@Query() query: ListerStockDto) {
    return this.stockService.listerPf(query);
  }

  @Get('pf/:code')
  @Permissions('stock.lecture')
  detailPf(@Param('code') code: string) {
    return this.stockService.detailPf(code);
  }

  @Get('pf-par-psf/:codePsf')
  @Permissions('stock.lecture')
  listerPfParPsf(@Param('codePsf') codePsf: string) {
    return this.stockService.listerPfParPsf(codePsf);
  }

  @Get('recettes/psf')
  @Permissions('stock.lecture')
  listerRecettesPsf(@Query() query: ListerRecettesPsfDto) {
    return this.stockService.listerRecettesPsf(query);
  }

  @Get('recettes/psf/:codePsf')
  @Permissions('stock.lecture')
  detailRecettePsf(@Param('codePsf') codePsf: string) {
    return this.stockService.detailRecettePsf(codePsf);
  }

  @Post('recettes/psf')
  @Permissions('stock.modification')
  creerRecettePsf(@Body() dto: CreerRecettePsfDto) {
    return this.stockService.creerRecettePsf(dto);
  }

  @Patch('recettes/psf/:id')
  @Permissions('stock.modification')
  modifierRecettePsf(@Param('id') id: string, @Body() dto: ModifierRecettePsfDto) {
    return this.stockService.modifierRecettePsf(id, dto);
  }

  @Delete('recettes/psf/:id')
  @Permissions('stock.modification')
  supprimerRecettePsf(@Param('id') id: string) {
    return this.stockService.supprimerRecettePsf(id);
  }

  @Get('recettes/pf')
  @Permissions('stock.lecture')
  listerRecettesPf(@Query() query: ListerRecettesPfDto) {
    return this.stockService.listerRecettesPf(query);
  }

  @Get('recettes/pf/:codePf')
  @Permissions('stock.lecture')
  detailRecettePf(@Param('codePf') codePf: string) {
    return this.stockService.detailRecettePf(codePf);
  }

  @Post('recettes/pf')
  @Permissions('stock.modification')
  creerRecettePf(@Body() dto: CreerRecettePfDto) {
    return this.stockService.creerRecettePf(dto);
  }

  @Patch('recettes/pf/:id')
  @Permissions('stock.modification')
  modifierRecettePf(@Param('id') id: string, @Body() dto: ModifierRecettePfDto) {
    return this.stockService.modifierRecettePf(id, dto);
  }

  @Delete('recettes/pf/:id')
  @Permissions('stock.modification')
  supprimerRecettePf(@Param('id') id: string) {
    return this.stockService.supprimerRecettePf(id);
  }

  @Post('matieres')
  @Permissions('stock.creation')
  creerMatiere(@Body() dto: CreerMatierePremiereDto) {
    return this.stockService.creerMatiere(dto);
  }

  @Patch('matieres/:code')
  @Permissions('stock.modification')
  modifierMatiere(@Param('code') code: string, @Body() dto: ModifierMatierePremiereDto) {
    return this.stockService.modifierMatiere(code, dto);
  }

  @Post('psf')
  @Permissions('stock.creation')
  creerPsf(@Body() dto: CreerProduitSemiFiniDto) {
    return this.stockService.creerPsf(dto);
  }

  @Patch('psf/:code')
  @Permissions('stock.modification')
  modifierPsf(@Param('code') code: string, @Body() dto: ModifierProduitSemiFiniDto) {
    return this.stockService.modifierPsf(code, dto);
  }

  @Post('pf')
  @Permissions('stock.creation')
  creerPf(@Body() dto: CreerProduitFiniDto) {
    return this.stockService.creerPf(dto);
  }

  @Patch('pf/:code')
  @Permissions('stock.modification')
  modifierPf(@Param('code') code: string, @Body() dto: ModifierProduitFiniDto) {
    return this.stockService.modifierPf(code, dto);
  }

  @Post('entree')
  @Permissions('stock.mouvement')
  creerEntree(@Body() dto: EnregistrerMouvementStockDto, @UtilisateurCourant('sub') utilisateurId: string) {
    return this.stockService.creerEntree(dto, utilisateurId);
  }

  @Post('sortie')
  @Permissions('stock.mouvement')
  creerSortie(@Body() dto: EnregistrerMouvementStockDto, @UtilisateurCourant('sub') utilisateurId: string) {
    return this.stockService.creerSortie(dto, utilisateurId);
  }

  @Get('mouvements')
  @Permissions('stock.lecture')
  listerMouvements(@Query() query: ListerMouvementsStockDto) {
    return this.stockService.listerMouvements(query);
  }

  @Get('resoudre-code')
  @Permissions('stock.lecture')
  resoudreCode(@Query('code') code: string) {
    return this.stockService.resoudreCode(code);
  }

  @Post('import-catalogue/preview')
  @Permissions('stock.creation')
  @UseInterceptors(FileInterceptor('file'))
  previewImportCatalogue(@UploadedFile() file: Express.Multer.File) {
    return this.stockImportService.preview(file);
  }

  @Post('import-catalogue/confirm')
  @Permissions('stock.creation')
  @UseInterceptors(FileInterceptor('file'))
  confirmImportCatalogue(
    @UploadedFile() file: Express.Multer.File,
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @UtilisateurCourant('sub') utilisateurId: string,
  ) {
    return this.stockImportService.confirm(file, entrepriseId, utilisateurId);
  }

  @Post('transformation/psf')
  @Permissions('stock.transformation')
  transformerVersPsf(@Body() dto: TransformerVersPsfDto, @UtilisateurCourant('sub') utilisateurId: string) {
    return this.stockService.transformerVersPsf(dto, utilisateurId);
  }

  @Post('transformation/pf')
  @Permissions('stock.transformation')
  transformerVersPf(@Body() dto: TransformerVersPfDto, @UtilisateurCourant('sub') utilisateurId: string) {
    return this.stockService.transformerVersPf(dto, utilisateurId);
  }

  @Get('capacite/psf/:codePsf')
  @Permissions('stock.lecture')
  capacitePsf(@Param('codePsf') codePsf: string) {
    return this.stockService.capacitePsf(codePsf);
  }

  @Get('capacite/pf/:codePf')
  @Permissions('stock.lecture')
  capacitePf(@Param('codePf') codePf: string) {
    return this.stockService.capacitePf(codePf);
  }
}
