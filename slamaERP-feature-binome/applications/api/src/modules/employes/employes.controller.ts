import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { CreerEmployeDto } from './dto/creer-employe.dto';
import { ListerEmployesDto } from './dto/lister-employes.dto';
import { ModifierEmployeDto } from './dto/modifier-employe.dto';
import { EmployesService } from './employes.service';

@ApiTags('employes')
@ApiBearerAuth()
@Controller('employes')
export class EmployesController {
  constructor(private readonly employesService: EmployesService) {}

  @Get()
  @Permissions('employes.lecture')
  lister(
    @Query() query: ListerEmployesDto,
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @UtilisateurCourant() utilisateurCourant: any,
  ) {
    return this.employesService.lister(entrepriseId, query, utilisateurCourant);
  }

  @Post()
  @Permissions('employes.creation')
  creer(@Body() dto: CreerEmployeDto, @UtilisateurCourant('entrepriseId') entrepriseId: string) {
    return this.employesService.creer(dto, entrepriseId);
  }

  @Get(':id')
  @Permissions('employes.lecture')
  detail(
    @Param('id') id: string,
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @UtilisateurCourant() utilisateurCourant: any,
  ) {
    return this.employesService.detail(id, entrepriseId, utilisateurCourant);
  }

  @Patch(':id')
  @Permissions('employes.modification')
  modifier(
    @Param('id') id: string,
    @Body() dto: ModifierEmployeDto,
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
  ) {
    return this.employesService.modifier(id, dto, entrepriseId);
  }

  @Delete(':id')
  @Permissions('employes.modification')
  supprimer(@Param('id') id: string, @UtilisateurCourant('entrepriseId') entrepriseId: string) {
    return this.employesService.supprimer(id, entrepriseId);
  }
}
