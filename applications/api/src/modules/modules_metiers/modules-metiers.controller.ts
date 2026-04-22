import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { PaginationDto } from '../../commun/dto/pagination.dto';
import { CreerModuleMetierDto } from './dto/creer-module-metier.dto';
import { ModifierModuleMetierDto } from './dto/modifier-module-metier.dto';
import { ModulesMetiersService } from './modules-metiers.service';

@ApiTags('modules-metiers')
@ApiBearerAuth()
@Controller('modules-metiers')
export class ModulesMetiersController {
  constructor(private readonly modulesMetiersService: ModulesMetiersService) {}

  @Get()
  @Permissions('modules_metiers.lecture')
  lister(@Query() query: PaginationDto) {
    return this.modulesMetiersService.lister(query);
  }

  @Post()
  @Permissions('modules_metiers.creation')
  creer(@Body() dto: CreerModuleMetierDto, @UtilisateurCourant('entrepriseId') entrepriseId: string) {
    return this.modulesMetiersService.creer(dto, entrepriseId);
  }

  @Get(':id')
  @Permissions('modules_metiers.lecture')
  detail(@Param('id') id: string) {
    return this.modulesMetiersService.detail(id);
  }

  @Patch(':id')
  @Permissions('modules_metiers.modification')
  modifier(@Param('id') id: string, @Body() dto: ModifierModuleMetierDto) {
    return this.modulesMetiersService.modifier(id, dto);
  }

  @Delete(':id')
  @Permissions('modules_metiers.modification')
  supprimer(@Param('id') id: string) {
    return this.modulesMetiersService.supprimer(id);
  }
}
