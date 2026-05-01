import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { PaginationDto } from '../../commun/dto/pagination.dto';
import { NotificationsService } from './notifications.service';

@ApiTags('notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @Permissions('notifications.lecture')
  lister(@UtilisateurCourant() utilisateur: any, @Query() query: PaginationDto) {
    return this.notificationsService.lister(utilisateur, query);
  }

  @Get('non-lues/compteur')
  @Permissions('notifications.lecture')
  compteur(@UtilisateurCourant() utilisateur: any) {
    return this.notificationsService.compteurNonLues(utilisateur);
  }

  @Post()
  @Permissions('notifications.creation')
  creer(
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @Body('utilisateurId') utilisateurId: string,
    @Body('titre') titre: string,
    @Body('message') message: string,
    ) {
    return this.notificationsService.creer(entrepriseId, utilisateurId, titre, message);
  }

  @Patch('tout-lire')
  @Permissions('notifications.lecture')
  toutLire(@UtilisateurCourant() utilisateur: any) {
    return this.notificationsService.toutMarquerCommeLu(utilisateur);
  }

  @Patch(':id/lire')
  @Permissions('notifications.lecture')
  marquerCommeLu(@Param('id') id: string, @UtilisateurCourant() utilisateur: any) {
    return this.notificationsService.marquerCommeLu(id, utilisateur);
  }

  @Patch(':id/lu')
  @Permissions('notifications.lecture')
  marquerCommeLuCompat(@Param('id') id: string, @UtilisateurCourant() utilisateur: any) {
    return this.notificationsService.marquerCommeLu(id, utilisateur);
  }
}
