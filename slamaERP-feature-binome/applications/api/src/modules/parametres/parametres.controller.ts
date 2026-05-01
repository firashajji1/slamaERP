import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { Public } from '../../commun/decorateurs/public.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { ModifierParametresPaiementDto } from './dto/modifier-parametres-paiement.dto';
import { ModifierParametreEntrepriseDto } from './dto/modifier-parametre-entreprise.dto';
import { ModifierReglesNumerotationDto } from './dto/modifier-regles-numerotation.dto';
import { ParametresService } from './parametres.service';

@ApiTags('parametres')
@ApiBearerAuth()
@Controller('parametres')
export class ParametresController {
  constructor(private readonly parametresService: ParametresService) {}

  @Get('entreprise')
  @Public()
  getEntreprise(@UtilisateurCourant('entrepriseId') entrepriseId: string) {
    if (entrepriseId) {
      return this.parametresService.getEntreprise(entrepriseId);
    }
    return this.parametresService.getEntreprisePublique();
  }

  @Patch('entreprise')
  @Permissions('parametres.modification')
  updateEntreprise(
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @Body() dto: ModifierParametreEntrepriseDto,
  ) {
    return this.parametresService.updateEntreprise(entrepriseId, dto);
  }

  @Get('numerotation')
  @Permissions('parametres.lecture')
  getNumerotation(@UtilisateurCourant('entrepriseId') entrepriseId: string) {
    return this.parametresService.getNumerotation(entrepriseId);
  }

  @Patch('numerotation')
  @Permissions('parametres.modification')
  updateNumerotation(
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @Body() dto: ModifierReglesNumerotationDto,
  ) {
    return this.parametresService.updateNumerotation(entrepriseId, dto);
  }

  @Get('paiement')
  @Permissions('parametres.lecture')
  getPaiement(@UtilisateurCourant('entrepriseId') entrepriseId: string) {
    return this.parametresService.getPaiement(entrepriseId);
  }

  @Post('paiement')
  @Permissions('parametres.modification')
  createPaiement(
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @Body() dto: ModifierParametresPaiementDto,
  ) {
    return this.parametresService.updatePaiement(entrepriseId, dto);
  }

  @Patch('paiement')
  @Permissions('parametres.modification')
  updatePaiement(
    @UtilisateurCourant('entrepriseId') entrepriseId: string,
    @Body() dto: ModifierParametresPaiementDto,
  ) {
    return this.parametresService.updatePaiement(entrepriseId, dto);
  }
}
