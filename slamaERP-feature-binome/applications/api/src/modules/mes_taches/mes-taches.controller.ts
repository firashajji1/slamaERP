import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { MesTachesService } from './mes-taches.service';

@ApiTags('mes-taches')
@ApiBearerAuth()
@Controller('mes-taches')
export class MesTachesController {
  constructor(private readonly mesTachesService: MesTachesService) {}

  @Get()
  lister(@UtilisateurCourant() utilisateur: any) {
    return this.mesTachesService.lister(utilisateur);
  }
}
