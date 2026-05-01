import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { mkdir, rm, writeFile } from 'fs/promises';
import { join } from 'path';

import { PrismaService } from '../../commun/prisma/prisma.service';
import { ModifierMonProfilDto } from './dto/modifier-mon-profil.dto';

@Injectable()
export class MonProfilService {
  constructor(private readonly prisma: PrismaService) {}

  async obtenir(utilisateurId: string) {
    const utilisateur = await this.prisma.utilisateur.findUnique({
      where: { id: utilisateurId },
      include: {
        employe: {
          include: {
            departement: true,
          },
        },
      },
    });

    if (!utilisateur || utilisateur.supprimeLe) {
      throw new NotFoundException('Utilisateur introuvable');
    }

    return this.formaterProfil(utilisateur);
  }

  async modifier(utilisateurId: string, dto: ModifierMonProfilDto) {
    const utilisateur = await this.prisma.utilisateur.findUnique({
      where: { id: utilisateurId },
      include: {
        employe: true,
      },
    });

    if (!utilisateur || utilisateur.supprimeLe) {
      throw new NotFoundException('Utilisateur introuvable');
    }

    const prenom = this.nettoyerChampTexteObligatoire(dto.prenom, 'prenom');
    const nom = this.nettoyerChampTexteObligatoire(dto.nom, 'nom');
    const telephone = this.nettoyerValeur(dto.telephone);
    const emailProfessionnel = this.nettoyerValeur(dto.emailProfessionnel);
    const poste = this.nettoyerChampTexteObligatoire(dto.poste, 'poste');

    if ((emailProfessionnel !== undefined || poste !== undefined) && !utilisateur.employe) {
      throw new BadRequestException(
        "Les champs employe ne peuvent pas etre modifies sans profil employe rattache.",
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.utilisateur.update({
        where: { id: utilisateurId },
        data: {
          prenom,
          nom,
          telephone,
        },
      });

      if (utilisateur.employe) {
        await tx.employe.update({
          where: { id: utilisateur.employe.id },
          data: {
            prenom,
            nom,
            telephone,
            emailProfessionnel,
            poste,
          },
        });
      }
    });

    return this.obtenir(utilisateurId);
  }

  async enregistrerPhoto(utilisateurId: string, file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Aucun fichier recu');
    }

    const typesAutorises = new Map<string, string>([
      ['image/jpeg', '.jpg'],
      ['image/png', '.png'],
      ['image/webp', '.webp'],
    ]);

    const extension = typesAutorises.get(file.mimetype);
    if (!extension) {
      throw new BadRequestException('Format non supporte. Utilisez jpg, jpeg, png ou webp.');
    }

    const utilisateur = await this.prisma.utilisateur.findUnique({ where: { id: utilisateurId } });
    if (!utilisateur || utilisateur.supprimeLe) {
      throw new NotFoundException('Utilisateur introuvable');
    }

    const dossier = join(process.cwd(), 'uploads', 'profils');
    await mkdir(dossier, { recursive: true });

    const nomFichier = `${utilisateur.id}-${randomUUID()}${extension}`;
    const cheminAbsolu = join(dossier, nomFichier);
    const photoProfilUrl = `/uploads/profils/${nomFichier}`;

    await writeFile(cheminAbsolu, file.buffer);
    await this.supprimerAnciennePhoto(utilisateur.photoProfilUrl);

    await this.prisma.utilisateur.update({
      where: { id: utilisateurId },
      data: { photoProfilUrl },
    });

    return this.obtenir(utilisateurId);
  }

  async supprimerPhoto(utilisateurId: string) {
    const utilisateur = await this.prisma.utilisateur.findUnique({ where: { id: utilisateurId } });
    if (!utilisateur || utilisateur.supprimeLe) {
      throw new NotFoundException('Utilisateur introuvable');
    }

    await this.supprimerAnciennePhoto(utilisateur.photoProfilUrl);
    await this.prisma.utilisateur.update({
      where: { id: utilisateurId },
      data: { photoProfilUrl: null },
    });

    return this.obtenir(utilisateurId);
  }

  private formaterProfil(utilisateur: {
    id: string;
    email: string;
    nomUtilisateur: string;
    prenom: string;
    nom: string;
    photoProfilUrl?: string | null;
    telephone: string | null;
    employe?: {
      id: string;
      telephone: string | null;
      poste: string;
      matricule: string;
      emailProfessionnel: string | null;
      departement?: { nom: string } | null;
    } | null;
  }) {
    return {
      prenom: utilisateur.prenom,
      nom: utilisateur.nom,
      email: utilisateur.email,
      nomUtilisateur: utilisateur.nomUtilisateur,
      photoProfilUrl: utilisateur.photoProfilUrl ?? null,
      telephone: utilisateur.employe?.telephone ?? utilisateur.telephone ?? null,
      poste: utilisateur.employe?.poste ?? null,
      departement: utilisateur.employe?.departement?.nom ?? null,
      matricule: utilisateur.employe?.matricule ?? null,
      employeId: utilisateur.employe?.id ?? null,
      emailProfessionnel: utilisateur.employe?.emailProfessionnel ?? null,
    };
  }

  private nettoyerValeur(valeur?: string) {
    if (valeur === undefined) {
      return undefined;
    }

    const nettoyee = valeur.trim();
    return nettoyee.length > 0 ? nettoyee : null;
  }

  private nettoyerChampTexteObligatoire(valeur: string | undefined, champ: string) {
    if (valeur === undefined) {
      return undefined;
    }

    const nettoyee = valeur.trim();

    if (!nettoyee) {
      throw new BadRequestException(`Le champ ${champ} ne peut pas etre vide.`);
    }

    return nettoyee;
  }

  private async supprimerAnciennePhoto(photoProfilUrl?: string | null) {
    if (!photoProfilUrl?.startsWith('/uploads/profils/')) {
      return;
    }

    const segments = photoProfilUrl.replace(/^\//, '').split('/');
    const cheminAbsolu = join(process.cwd(), ...segments);
    await rm(cheminAbsolu, { force: true }).catch(() => undefined);
  }
}
