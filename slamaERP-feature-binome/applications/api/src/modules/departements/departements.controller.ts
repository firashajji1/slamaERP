import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { PaginationDto } from '../../commun/dto/pagination.dto';
import { DepartementsService } from './departements.service';
import { CreerDepartementDto } from './dto/creer-departement.dto';
import { ModifierDepartementDto } from './dto/modifier-departement.dto';

@ApiTags('departements')
@ApiBearerAuth()
@Controller('departements')
export class DepartementsController {
  constructor(private readonly departementsService: DepartementsService) {}

  @Get()
  @Permissions('employes.lecture')
  lister(
    @Query() query: PaginationDto,
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
  ) {
    return this.departementsService.lister(entrepriseId, query);
  }

  @Post()
  @Permissions('employes.creation')
  creer(@Body() dto: CreerDepartementDto, @UtilisateurCourant('entrepriseId') entrepriseId: string) {
    return this.departementsService.creer(entrepriseId, dto);
  }

  @Patch(':id')
  @Permissions('employes.modification')
  modifier(
    @Param('id') id: string,
    @Body() dto: ModifierDepartementDto,
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
  ) {
    return this.departementsService.modifier(id, entrepriseId, dto);
  }

  @Delete(':id')
  @Permissions('employes.modification')
  supprimer(@Param('id') id: string, @UtilisateurCourant('entrepriseId') entrepriseId: string) {
    return this.departementsService.supprimer(id, entrepriseId);
  }
}
