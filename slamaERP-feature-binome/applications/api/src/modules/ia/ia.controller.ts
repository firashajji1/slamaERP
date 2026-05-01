import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { IaService } from './ia.service';

@ApiTags('ia')
@ApiBearerAuth()
@Controller('ia')
export class IaController {
  constructor(private readonly iaService: IaService) {}

  @Get('modeles')
  @Permissions('ia.lecture')
  modeles() {
    return this.iaService.modeles();
  }

  @Post('modeles')
  @Permissions('ia.creation')
  creerModele(
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @Body()
    body: { code: string; nom: string; version: string; type: string; etat: 'ACTIF' | 'INACTIF' | 'BROUILLON' | 'ARCHIVE' },
  ) {
    return this.iaService.creerModele(entrepriseId, body);
  }

  @Get('predictions')
  @Permissions('ia.lecture')
  historique() {
    return this.iaService.historique();
  }

  @Post('predictions')
  @Permissions('ia.creation')
  predire(
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @UtilisateurCourant('sub') utilisateurId: string,
    @Body()
    body: { moduleMetierId: string; modeleIaId?: string; donnees: Record<string, unknown> },
  ) {
    return this.iaService.predire(entrepriseId, utilisateurId, body);
  }
}
