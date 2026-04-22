import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { PaginationDto } from '../../commun/dto/pagination.dto';
import { CreerUtilisateurDto } from './dto/creer-utilisateur.dto';
import { ModifierUtilisateurDto } from './dto/modifier-utilisateur.dto';
import { UtilisateursService } from './utilisateurs.service';

@ApiTags('utilisateurs')
@ApiBearerAuth()
@Controller('utilisateurs')
export class UtilisateursController {
  constructor(private readonly utilisateursService: UtilisateursService) {}

  @Get()
  @Permissions('utilisateurs.lecture')
  lister(@Query() query: PaginationDto) {
    return this.utilisateursService.lister(query);
  }

  @Post()
  @Permissions('utilisateurs.creation')
  creer(@Body() dto: CreerUtilisateurDto, @UtilisateurCourant('entrepriseId') entrepriseId: string) {
    return this.utilisateursService.creer(dto, entrepriseId);
  }

  @Get(':id')
  @Permissions('utilisateurs.lecture')
  detail(@Param('id') id: string) {
    return this.utilisateursService.detail(id);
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
  sessions(@Param('id') id: string) {
    return this.utilisateursService.sessions(id);
  }

  @Delete(':id')
  @Permissions('utilisateurs.suppression')
  supprimer(@Param('id') id: string) {
    return this.utilisateursService.supprimer(id);
  }
}
