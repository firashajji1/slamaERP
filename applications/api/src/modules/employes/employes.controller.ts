import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { PaginationDto } from '../../commun/dto/pagination.dto';
import { CreerEmployeDto } from './dto/creer-employe.dto';
import { ModifierEmployeDto } from './dto/modifier-employe.dto';
import { EmployesService } from './employes.service';

@ApiTags('employes')
@ApiBearerAuth()
@Controller('employes')
export class EmployesController {
  constructor(private readonly employesService: EmployesService) {}

  @Get()
  @Permissions('employes.lecture')
  lister(@Query() query: PaginationDto) {
    return this.employesService.lister(query);
  }

  @Post()
  @Permissions('employes.creation')
  creer(@Body() dto: CreerEmployeDto, @UtilisateurCourant('entrepriseId') entrepriseId: string) {
    return this.employesService.creer(dto, entrepriseId);
  }

  @Get(':id')
  @Permissions('employes.lecture')
  detail(@Param('id') id: string) {
    return this.employesService.detail(id);
  }

  @Patch(':id')
  @Permissions('employes.modification')
  modifier(@Param('id') id: string, @Body() dto: ModifierEmployeDto) {
    return this.employesService.modifier(id, dto);
  }

  @Delete(':id')
  @Permissions('employes.modification')
  supprimer(@Param('id') id: string) {
    return this.employesService.supprimer(id);
  }
}
