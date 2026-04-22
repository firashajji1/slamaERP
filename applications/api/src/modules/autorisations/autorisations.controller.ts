import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { PaginationDto } from '../../commun/dto/pagination.dto';
import { AutorisationsService } from './autorisations.service';

@ApiTags('autorisations')
@ApiBearerAuth()
@Controller('autorisations')
export class AutorisationsController {
  constructor(private readonly autorisationsService: AutorisationsService) {}

  @Get('permissions')
  @Permissions('autorisations.lecture')
  permissions(@Query() query: PaginationDto) {
    return this.autorisationsService.permissions(query);
  }

  @Get('roles-globaux')
  @Permissions('autorisations.lecture')
  rolesGlobaux() {
    return this.autorisationsService.rolesGlobaux();
  }

  @Post('roles-globaux')
  @Permissions('autorisations.modification')
  creerRoleGlobal(@Body() body: { code: string; nom: string; description?: string; permissionIds?: string[] }) {
    return this.autorisationsService.creerRoleGlobal(body);
  }

  @Get('roles-modules')
  @Permissions('autorisations.lecture')
  rolesModules() {
    return this.autorisationsService.rolesModules();
  }

  @Post('roles-modules')
  @Permissions('autorisations.modification')
  creerRoleModule(
    @Body()
    body: { moduleMetierId: string; code: string; nom: string; description?: string; permissionIds?: string[] },
  ) {
    return this.autorisationsService.creerRoleModule(body);
  }

  @Get('affectations-modules')
  @Permissions('autorisations.lecture')
  affectationsModules() {
    return this.autorisationsService.affectationsModules();
  }

  @Post('affectations-role-global')
  @Permissions('autorisations.modification')
  affecterRoleGlobal(@Body() body: { utilisateurId: string; roleGlobalId: string; actif?: boolean }) {
    return this.autorisationsService.affecterRoleGlobal(body);
  }

  @Post('affectations-modules')
  @Permissions('autorisations.modification')
  affecterModule(
    @Body()
    body: {
      utilisateurId: string;
      moduleMetierId: string;
      roleModuleId?: string;
      actif?: boolean;
    },
  ) {
    return this.autorisationsService.affecterModule(body);
  }
}
