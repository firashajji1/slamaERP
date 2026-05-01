import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { RechercheService } from './recherche.service';

@ApiTags('recherche')
@ApiBearerAuth()
@Controller('recherche')
export class RechercheController {
  constructor(private readonly rechercheService: RechercheService) {}

  @Get()
  rechercher(@UtilisateurCourant() utilisateur: any, @Query('q') q: string) {
    return this.rechercheService.rechercher(utilisateur, q ?? '');
  }
}
