import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { SansJournalAudit } from '../../commun/decorateurs/sans-journal-audit.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { PaginationDto } from '../../commun/dto/pagination.dto';
import { CreationCompleteModuleDto } from './dto/creation-complete-module.dto';
import { CreerUtilisateurDto } from './dto/creer-utilisateur.dto';
import { CreationCompleteRhDto } from './dto/creation-complete-rh.dto';
import { ModifierUtilisateurDto } from './dto/modifier-utilisateur.dto';
import { UtilisateursService } from './utilisateurs.service';

@ApiTags('utilisateurs')
@ApiBearerAuth()
@Controller('utilisateurs')
export class UtilisateursController {
  constructor(private readonly utilisateursService: UtilisateursService) {}

  @Get()
  @Permissions('utilisateurs.lecture')
  lister(@Query() query: PaginationDto, @UtilisateurCourant() utilisateurCourant: any) {
    return this.utilisateursService.lister(query, utilisateurCourant);
  }

  @Post()
  @Permissions('utilisateurs.creation')
  creer(@Body() dto: CreerUtilisateurDto, @UtilisateurCourant('entrepriseId') entrepriseId: string) {
    return this.utilisateursService.creer(dto, entrepriseId);
  }

  @Post('creation-complete-rh')
  @SansJournalAudit()
  @Permissions(
    'utilisateurs.creation',
    'employes.creation',
    'autorisations.modification',
    'notifications.creation',
  )
  creerCompteRhComplet(
    @Body() dto: CreationCompleteRhDto,
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @UtilisateurCourant('sub') utilisateurConnecteId: string,
    @UtilisateurCourant('roleGlobalCodes') roleGlobalCodes: string[],
    @Req() requete: Request,
  ) {
    return this.utilisateursService.creerCompteRhComplet(dto, {
      entrepriseId,
      utilisateurConnecteId,
      roleGlobalCodes,
      adresseIp: requete.ip,
      agentUtilisateur: requete.headers['user-agent'],
    });
  }

  @Post('creation-complete-module')
  @SansJournalAudit()
  @Permissions(
    'utilisateurs.creation',
    'employes.creation',
    'autorisations.modification',
    'notifications.creation',
  )
  creerCompteModuleComplet(
    @Body() dto: CreationCompleteModuleDto,
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @UtilisateurCourant('sub') utilisateurConnecteId: string,
    @UtilisateurCourant('roleGlobalCodes') roleGlobalCodes: string[],
    @Req() requete: Request,
  ) {
    return this.utilisateursService.creerCompteModuleComplet(dto, {
      entrepriseId,
      utilisateurConnecteId,
      roleGlobalCodes,
      adresseIp: requete.ip,
      agentUtilisateur: requete.headers['user-agent'],
    });
  }

  @Get(':id')
  @Permissions('utilisateurs.lecture')
  detail(@Param('id') id: string, @UtilisateurCourant() utilisateurCourant: any) {
    return this.utilisateursService.detail(id, utilisateurCourant);
  }

  @Patch(':id')
  @Permissions('utilisateurs.modification')
  modifier(@Param('id') id: string, @Body() dto: ModifierUtilisateurDto) {
    return this.utilisateursService.modifier(id, dto);
  }

  @Patch(':id/actif')
  @Permissions('utilisateurs.modification')
  activer(@Param('id') id: string, @Body('actif') actif: boolean) {
    return this.utilisateursService.activer(id, actif);
  }

  @Patch(':id/verrouillage')
  @Permissions('utilisateurs.modification')
  verrouiller(@Param('id') id: string, @Body('verrouille') verrouille: boolean) {
    return this.utilisateursService.verrouiller(id, verrouille);
  }

  @Get(':id/sessions')
  @Permissions('utilisateurs.lecture')
  sessions(@Param('id') id: string, @UtilisateurCourant() utilisateurCourant: any) {
    return this.utilisateursService.sessions(id, utilisateurCourant);
  }

  @Delete(':id')
  @Permissions('utilisateurs.suppression')
  supprimer(@Param('id') id: string) {
    return this.utilisateursService.supprimer(id);
  }
}
