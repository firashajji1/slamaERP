import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { ArticlesImportService } from './articles-import.service';
import { CreerArticleDto } from './dto/creer-article.dto';
import { CreerFamilleArticleDto } from './dto/creer-famille-article.dto';
import { ListerArticlesDto } from './dto/lister-articles.dto';
import { ModifierArticleDto } from './dto/modifier-article.dto';
import { ModifierFamilleArticleDto } from './dto/modifier-famille-article.dto';
import { ArticlesService } from './articles.service';

@ApiTags('articles')
@ApiBearerAuth()
@Controller('articles')
export class ArticlesController {
  constructor(
    private readonly articlesService: ArticlesService,
    private readonly articlesImportService: ArticlesImportService,
  ) {}

  @Get('familles')
  @Permissions('articles.lecture')
  listerFamilles(@Query() query: ListerArticlesDto) {
    return this.articlesService.listerFamilles(query);
  }

  @Get('familles/:code')
  @Permissions('articles.lecture')
  detailFamille(@Param('code') code: string) {
    return this.articlesService.detailFamille(code);
  }

  @Post('familles')
  @Permissions('articles.creation')
  creerFamille(@Body() dto: CreerFamilleArticleDto) {
    return this.articlesService.creerFamille(dto);
  }

  @Patch('familles/:code')
  @Permissions('articles.modification')
  modifierFamille(@Param('code') code: string, @Body() dto: ModifierFamilleArticleDto) {
    return this.articlesService.modifierFamille(code, dto);
  }

  @Delete('familles/:code')
  @Permissions('articles.suppression')
  supprimerFamille(@Param('code') code: string) {
    return this.articlesService.supprimerFamille(code);
  }

  @Get('resoudre-stock-source')
  @Permissions('articles.lecture')
  resoudreStockSource(@Query('typeStockSource') typeStockSource: string, @Query('codeStockSource') codeStockSource: string) {
    return this.articlesService.resoudreStockSource(typeStockSource, codeStockSource);
  }

  @Get()
  @Permissions('articles.lecture')
  listerArticles(@Query() query: ListerArticlesDto) {
    return this.articlesService.listerArticles(query);
  }

  @Post('import/preview')
  @Permissions('articles.creation')
  @UseInterceptors(FileInterceptor('file'))
  previewImport(@UploadedFile() file: Express.Multer.File) {
    return this.articlesImportService.preview(file);
  }

  @Post('import/confirm')
  @Permissions('articles.creation')
  @UseInterceptors(FileInterceptor('file'))
  confirmImport(
    @UploadedFile() file: Express.Multer.File,
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @UtilisateurCourant('sub') utilisateurId: string,
  ) {
    return this.articlesImportService.confirm(file, entrepriseId, utilisateurId);
  }

  @Get(':codeArticle')
  @Permissions('articles.lecture')
  detailArticle(@Param('codeArticle') codeArticle: string) {
    return this.articlesService.detailArticle(codeArticle);
  }

  @Post()
  @Permissions('articles.creation')
  creerArticle(@Body() dto: CreerArticleDto) {
    return this.articlesService.creerArticle(dto);
  }

  @Patch(':codeArticle')
  @Permissions('articles.modification')
  modifierArticle(@Param('codeArticle') codeArticle: string, @Body() dto: ModifierArticleDto) {
    return this.articlesService.modifierArticle(codeArticle, dto);
  }

  @Delete(':codeArticle')
  @Permissions('articles.suppression')
  supprimerArticle(@Param('codeArticle') codeArticle: string) {
    return this.articlesService.supprimerArticle(codeArticle);
  }
}
