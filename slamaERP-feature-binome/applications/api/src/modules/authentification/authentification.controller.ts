import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';

import { Public } from '../../commun/decorateurs/public.decorator';
import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { ChangementMotDePasseDto } from './dto/changement-mot-de-passe.dto';
import { ConnexionDto } from './dto/connexion.dto';
import { AuthentificationService } from './authentification.service';

@ApiTags('authentification')
@ApiBearerAuth()
@Controller('authentification')
export class AuthentificationController {
  constructor(private readonly authentificationService: AuthentificationService) {}

  @Public()
  @Post('connexion')
  async connexion(@Body() dto: ConnexionDto, @Req() requete: Request, @Res({ passthrough: true }) reponse: Response) {
    const resultat = await this.authentificationService.connexion(dto, {
      adresseIp: requete.ip,
      agentUtilisateur: requete.headers['user-agent'],
    });

    reponse.cookie('access_token', resultat.accessToken, { httpOnly: true, sameSite: 'lax' });
    reponse.cookie('refresh_token', resultat.refreshToken, { httpOnly: true, sameSite: 'lax' });

    return resultat;
  }

  @Public()
  @Post('rafraichir')
  async rafraichir(@Req() requete: Request, @Res({ passthrough: true }) reponse: Response) {
    const refreshToken =
      requete.cookies?.refresh_token ??
      requete.headers.authorization?.replace('Bearer ', '') ??
      '';
    const resultat = await this.authentificationService.rafraichir(refreshToken);
    reponse.cookie('access_token', resultat.accessToken, { httpOnly: true, sameSite: 'lax' });
    reponse.cookie('refresh_token', resultat.refreshToken, { httpOnly: true, sameSite: 'lax' });
    return resultat;
  }

  @Post('deconnexion')
  async deconnexion(@UtilisateurCourant('sub') utilisateurId: string, @Res({ passthrough: true }) reponse: Response) {
    reponse.clearCookie('access_token');
    reponse.clearCookie('refresh_token');
    return this.authentificationService.deconnexion(utilisateurId);
  }

  @Get('profil')
  profil(@UtilisateurCourant('sub') utilisateurId: string) {
    return this.authentificationService.profil(utilisateurId);
  }

  @Post('changer-mot-de-passe')
  changerMotDePasse(
    @UtilisateurCourant('sub') utilisateurId: string,
    @Body() dto: ChangementMotDePasseDto,
  ) {
    return this.authentificationService.changerMotDePasse(utilisateurId, dto);
  }
}
