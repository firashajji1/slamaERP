import { Body, Controller, Delete, Get, Patch, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';

import { UtilisateurCourant } from '../../commun/decorateurs/utilisateur-courant.decorator';
import { ModifierMonProfilDto } from './dto/modifier-mon-profil.dto';
import { MonProfilService } from './mon-profil.service';

@ApiTags('mon-profil')
@ApiBearerAuth()
@Controller('mon-profil')
export class MonProfilController {
  constructor(private readonly monProfilService: MonProfilService) {}

  @Get()
  obtenir(@UtilisateurCourant('sub') utilisateurId: string) {
    return this.monProfilService.obtenir(utilisateurId);
  }

  @Patch()
  modifier(
    @UtilisateurCourant('sub') utilisateurId: string,
    @Body() dto: ModifierMonProfilDto,
  ) {
    return this.monProfilService.modifier(utilisateurId, dto);
  }

  @Post('photo')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 2 * 1024 * 1024 } }))
  ajouterPhoto(
    @UtilisateurCourant('sub') utilisateurId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.monProfilService.enregistrerPhoto(utilisateurId, file);
  }

  @Delete('photo')
  supprimerPhoto(@UtilisateurCourant('sub') utilisateurId: string) {
    return this.monProfilService.supprimerPhoto(utilisateurId);
  }
}
