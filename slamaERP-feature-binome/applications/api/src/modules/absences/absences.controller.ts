import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { AbsencesService } from './absences.service';
import { CreerAbsenceDto } from './dto/creer-absence.dto';
import { ListerAbsencesDto } from './dto/lister-absences.dto';
import { ModifierAbsenceDto } from './dto/modifier-absence.dto';

@ApiTags('rh-absences')
@ApiBearerAuth()
@Controller('rh/absences')
export class AbsencesController {
  constructor(private readonly absencesService: AbsencesService) {}

  @Get()
  @Permissions('absences.lecture')
  lister(
    @Query() query: ListerAbsencesDto,
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
  ) {
    return this.absencesService.lister(entrepriseId, query);
  }

  @Post()
  @Permissions('absences.creation')
  creer(@Body() dto: CreerAbsenceDto, @UtilisateurCourant('entrepriseId') entrepriseId: string) {
    return this.absencesService.creer(entrepriseId, dto);
  }

  @Get(':id')
  @Permissions('absences.lecture')
  detail(@Param('id') id: string, @UtilisateurCourant('entrepriseId') entrepriseId: string) {
    return this.absencesService.detail(id, entrepriseId);
  }

  @Patch(':id')
  @Permissions('absences.modification')
  modifier(
    @Param('id') id: string,
    @Body() dto: ModifierAbsenceDto,
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
  ) {
    return this.absencesService.modifier(id, entrepriseId, dto);
  }
}
