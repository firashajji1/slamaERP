import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

import { PrismaService } from '../../commun/prisma/prisma.service';
import { ChangementMotDePasseDto } from './dto/changement-mot-de-passe.dto';
import { ConnexionDto } from './dto/connexion.dto';

@Injectable()
export class AuthentificationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async connexion(dto: ConnexionDto, contexte: { adresseIp?: string; agentUtilisateur?: string }) {
    const identifiant = (dto.identifiant || dto.login || '').trim();
    const emailNormalise = identifiant.toLowerCase();
    const utilisateur = await this.prisma.utilisateur.findFirst({
      where: {
        supprimeLe: null,
        OR: [{ email: emailNormalise }, { nomUtilisateur: identifiant }],
      },
      include: {
        affectationsRoleGlobal: {
          where: { actif: true },
          include: {
            roleGlobal: {
              include: {
                permissions: { include: { permission: true } },
              },
            },
          },
        },
        affectationsModule: {
          where: { actif: true },
          include: {
            roleModule: {
              include: {
                permissions: { include: { permission: true } },
              },
            },
            moduleMetier: true,
          },
        },
      },
    });

    if (!utilisateur?.motDePasseHash || !(await bcrypt.compare(dto.motDePasse, utilisateur.motDePasseHash))) {
      throw new UnauthorizedException('Identifiants invalides');
    }

    if (!utilisateur.actif) {
      throw new ForbiddenException('Compte desactive');
    }

    if (utilisateur.verrouille) {
      throw new ForbiddenException('Compte verrouille');
    }

    const jetons = await this.genererJetons(utilisateur.id);
    await this.prisma.sessionConnexion.create({
      data: {
        utilisateurId: utilisateur.id,
        jetonRefreshHash: await bcrypt.hash(jetons.refreshToken, 10),
        expireLe: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        adresseIp: contexte.adresseIp,
        agentUtilisateur: contexte.agentUtilisateur,
      },
    });

    await this.prisma.utilisateur.update({
      where: { id: utilisateur.id },
      data: { dernierAccesLe: new Date() },
    });

    return {
      utilisateur: this.formaterUtilisateur(utilisateur),
      ...jetons,
    };
  }

  async chargerUtilisateurAuthentifie(utilisateurId: string) {
    const utilisateur = await this.prisma.utilisateur.findUnique({
      where: { id: utilisateurId },
      include: {
        affectationsRoleGlobal: {
          where: { actif: true },
          include: {
            roleGlobal: {
              include: { permissions: { include: { permission: true } } },
            },
          },
        },
        affectationsModule: {
          where: { actif: true },
          include: {
            roleModule: { include: { permissions: { include: { permission: true } } } },
            moduleMetier: true,
          },
        },
      },
    });

    if (!utilisateur || utilisateur.supprimeLe) {
      throw new UnauthorizedException();
    }

    const permissions = new Set<string>();
    const rolesGlobaux = utilisateur.affectationsRoleGlobal.map((affectation: any) => {
      affectation.roleGlobal.permissions.forEach((item: any) =>
        permissions.add(`${item.permission.moduleCible}.${item.permission.action}`),
      );
      return affectation.roleGlobal.nom;
    });
    const roleGlobalCodes = utilisateur.affectationsRoleGlobal.map((affectation: any) => affectation.roleGlobal.code);

    const rolesModules = utilisateur.affectationsModule
      .filter((item: any) => item.roleModule)
      .map((item: any) => {
        item.roleModule?.permissions.forEach((permission: any) =>
          permissions.add(`${permission.permission.moduleCible}.${permission.permission.action}`),
        );
        return {
          module: item.moduleMetier.codeModule,
          role: item.roleModule?.nom,
          codeRole: item.roleModule?.code,
        };
      });

    return {
      sub: utilisateur.id,
      email: utilisateur.email,
      nomUtilisateur: utilisateur.nomUtilisateur,
      codeUtilisateur: utilisateur.codeUtilisateur,
      prenom: utilisateur.prenom,
      nom: utilisateur.nom,
      photoProfilUrl: utilisateur.photoProfilUrl,
      dernierAccesLe: utilisateur.dernierAccesLe,
      changementMotDePasseObligatoire: utilisateur.changementMotDePasseObligatoire,
      rolesGlobaux,
      roleGlobalCodes,
      rolesModules,
      permissions: Array.from(permissions),
      entrepriseId: utilisateur.entrepriseId,
    };
  }

  async rafraichir(refreshToken: string) {
    const sessions = await this.prisma.sessionConnexion.findMany({
      where: {
        revoqueeLe: null,
        expireLe: { gt: new Date() },
      },
      include: { utilisateur: true },
    });

    const session = await this.trouverSessionParJeton(refreshToken, sessions);
    if (!session) {
      throw new UnauthorizedException('Session invalide');
    }

    return this.genererJetons(session.utilisateurId);
  }

  async deconnexion(utilisateurId: string) {
    await this.prisma.sessionConnexion.updateMany({
      where: { utilisateurId, revoqueeLe: null },
      data: { revoqueeLe: new Date() },
    });
    return { message: 'Deconnexion effectuee' };
  }

  async profil(utilisateurId: string) {
    return this.chargerUtilisateurAuthentifie(utilisateurId);
  }

  async changerMotDePasse(utilisateurId: string, dto: ChangementMotDePasseDto) {
    const utilisateur = await this.prisma.utilisateur.findUnique({ where: { id: utilisateurId } });
    if (!utilisateur) {
      throw new NotFoundException('Utilisateur introuvable');
    }

    const valide = await bcrypt.compare(dto.motDePasseActuel, utilisateur.motDePasseHash);
    if (!valide) {
      throw new UnauthorizedException('Mot de passe actuel incorrect');
    }

    await this.prisma.utilisateur.update({
      where: { id: utilisateurId },
      data: {
        motDePasseHash: await bcrypt.hash(dto.nouveauMotDePasse, 10),
        changementMotDePasseObligatoire: false,
      },
    });

    return { message: 'Mot de passe mis a jour', changementMotDePasseObligatoire: false };
  }

  private async genererJetons(utilisateurId: string) {
    const utilisateur = await this.chargerUtilisateurAuthentifie(utilisateurId);
    const chargeUtile = {
      sub: utilisateur.sub,
      email: utilisateur.email,
      permissions: utilisateur.permissions,
      rolesGlobaux: utilisateur.rolesGlobaux,
      roleGlobalCodes: utilisateur.roleGlobalCodes,
      rolesModules: utilisateur.rolesModules,
    };

    const accessToken = await this.jwtService.signAsync(chargeUtile, {
      secret: process.env.JWT_SECRET ?? 'change-me-access',
      expiresIn: (process.env.JWT_EXPIRES_IN ?? '15m') as any,
    });

    const refreshToken = await this.jwtService.signAsync(
      { sub: utilisateur.sub },
      {
        secret: process.env.JWT_REFRESH_SECRET ?? 'change-me-refresh',
        expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN ?? '7d') as any,
      },
    );

    return { accessToken, refreshToken };
  }

  private async trouverSessionParJeton(
    jeton: string,
    sessions: {
      id: string;
      utilisateurId: string;
      jetonRefreshHash: string;
      utilisateur: { id: string };
    }[],
  ) {
    for (const session of sessions) {
      if (await bcrypt.compare(jeton, session.jetonRefreshHash)) {
        return session;
      }
    }
    return null;
  }

  private formaterUtilisateur(utilisateur: {
      id: string;
      email: string;
      codeUtilisateur: string;
      nomUtilisateur: string;
      prenom: string;
      nom: string;
      photoProfilUrl?: string | null;
      dernierAccesLe?: Date | null;
      changementMotDePasseObligatoire?: boolean;
    }) {
    return {
      id: utilisateur.id,
      email: utilisateur.email,
      codeUtilisateur: utilisateur.codeUtilisateur,
      nomUtilisateur: utilisateur.nomUtilisateur,
      prenom: utilisateur.prenom,
      nom: utilisateur.nom,
      photoProfilUrl: utilisateur.photoProfilUrl ?? null,
      dernierAccesLe: utilisateur.dernierAccesLe ?? null,
      changementMotDePasseObligatoire: utilisateur.changementMotDePasseObligatoire ?? false,
    };
  }
}
