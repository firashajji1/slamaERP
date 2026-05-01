import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ModuleNotification, NiveauNotification, Prisma, StatutAbsence, TypeAbsence } from '@prisma/client';

import { PrismaService } from '../../commun/prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreerAbsenceDto } from './dto/creer-absence.dto';
import { ListerAbsencesDto } from './dto/lister-absences.dto';
import { ModifierAbsenceDto } from './dto/modifier-absence.dto';

@Injectable()
export class AbsencesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async lister(entrepriseId: string, query: ListerAbsencesDto) {
    const where: Prisma.AbsenceWhereInput = {
      entrepriseId,
      supprimeLe: null,
      ...(query.recherche
        ? {
            OR: [
              { motif: { contains: query.recherche, mode: 'insensitive' } },
              { commentaire: { contains: query.recherche, mode: 'insensitive' } },
              { employe: { prenom: { contains: query.recherche, mode: 'insensitive' } } },
              { employe: { nom: { contains: query.recherche, mode: 'insensitive' } } },
              { employe: { matricule: { contains: query.recherche, mode: 'insensitive' } } },
            ],
          }
        : {}),
      ...(query.employeId ? { employeId: query.employeId } : {}),
      ...(query.typeAbsence ? { typeAbsence: query.typeAbsence } : {}),
      ...(query.statut ? { statut: query.statut } : {}),
      ...(query.dateDebut || query.dateFin
        ? {
            AND: [
              query.dateDebut ? { dateFin: { gte: new Date(query.dateDebut) } } : {},
              query.dateFin ? { dateDebut: { lte: new Date(query.dateFin) } } : {},
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.absence.findMany({
        where,
        include: {
          employe: {
            include: {
              departement: true,
              utilisateur: true,
            },
          },
        },
        orderBy: [{ dateDebut: 'desc' }, { creeLe: 'desc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.absence.count({ where }),
    ]);

    return {
      items,
      total,
      page: query.page,
      limite: query.limite,
      totalPages: Math.ceil(total / query.limite) || 1,
    };
  }

  async creer(entrepriseId: string, dto: CreerAbsenceDto) {
    await this.verifierDates(dto.dateDebut, dto.dateFin);
    await this.verifierEmploye(dto.employeId, entrepriseId);
    await this.verifierChevauchement(
      entrepriseId,
      dto.employeId,
      new Date(dto.dateDebut),
      new Date(dto.dateFin),
    );

    const absence = await this.prisma.absence.create({
      data: {
        entrepriseId,
        employeId: dto.employeId,
        typeAbsence: dto.typeAbsence,
        statut: dto.statut ?? StatutAbsence.EN_ATTENTE,
        estCongeMaladie: dto.typeAbsence === TypeAbsence.CONGE_MALADIE ? true : Boolean(dto.estCongeMaladie),
        dateDebut: new Date(dto.dateDebut),
        dateFin: new Date(dto.dateFin),
        motif: dto.motif.trim(),
        commentaire: this.nettoyerValeur(dto.commentaire),
      },
      include: {
        employe: { include: { departement: true, utilisateur: true } },
      },
    });

    if (absence.statut === StatutAbsence.EN_ATTENTE) {
      await this.notificationsService.notifierParPermissionOuModule({
        entrepriseId,
        permission: 'absences.lecture',
        codeModule: 'RH',
        titre: 'Absence RH a valider',
        message: `${absence.employe.prenom} ${absence.employe.nom} a une absence en attente.`,
        module: ModuleNotification.RH,
        type: 'ABSENCE_A_VALIDER',
        niveau: NiveauNotification.WARNING,
        lienCible: `/rh/absences?recherche=${encodeURIComponent(absence.employe.matricule)}`,
        donneesJson: { absenceId: absence.id, employeId: absence.employeId },
      });
    }

    return absence;
  }

  async detail(id: string, entrepriseId: string) {
    return this.trouverOuEchouer(id, entrepriseId);
  }

  async modifier(id: string, entrepriseId: string, dto: ModifierAbsenceDto) {
    const courant = await this.trouverOuEchouer(id, entrepriseId);
    if (dto.employeId) {
      await this.verifierEmploye(dto.employeId, entrepriseId);
    }

    const dateDebut = dto.dateDebut ? new Date(dto.dateDebut) : undefined;
    const dateFin = dto.dateFin ? new Date(dto.dateFin) : undefined;
    if (dateDebut || dateFin) {
      await this.verifierDates(
        dto.dateDebut ?? courant.dateDebut.toISOString(),
        dto.dateFin ?? courant.dateFin.toISOString(),
      );
    }

    await this.verifierChevauchement(
      entrepriseId,
      dto.employeId ?? courant.employeId,
      dateDebut ?? courant.dateDebut,
      dateFin ?? courant.dateFin,
      id,
    );

    return this.prisma.absence.update({
      where: { id },
      data: {
        ...(dto.employeId !== undefined ? { employeId: dto.employeId } : {}),
        ...(dto.typeAbsence !== undefined ? { typeAbsence: dto.typeAbsence } : {}),
        ...(dto.statut !== undefined ? { statut: dto.statut } : {}),
        ...(dto.estCongeMaladie !== undefined ? { estCongeMaladie: dto.estCongeMaladie } : {}),
        ...(dateDebut ? { dateDebut } : {}),
        ...(dateFin ? { dateFin } : {}),
        ...(dto.motif !== undefined ? { motif: dto.motif.trim() } : {}),
        ...(dto.commentaire !== undefined ? { commentaire: this.nettoyerValeur(dto.commentaire) } : {}),
      },
      include: {
        employe: { include: { departement: true, utilisateur: true } },
      },
    });
  }

  private async trouverOuEchouer(id: string, entrepriseId: string) {
    const absence = await this.prisma.absence.findFirst({
      where: { id, entrepriseId, supprimeLe: null },
      include: {
        employe: { include: { departement: true, utilisateur: true } },
      },
    });

    if (!absence) {
      throw new NotFoundException('Absence introuvable');
    }

    return absence;
  }

  private async verifierEmploye(employeId: string, entrepriseId: string) {
    const employe = await this.prisma.employe.findFirst({
      where: { id: employeId, entrepriseId, supprimeLe: null, actif: true },
    });

    if (!employe) {
      throw new BadRequestException('Employe invalide pour cette absence.');
    }
  }

  private async verifierDates(dateDebut: string, dateFin: string) {
    const debut = new Date(dateDebut);
    const fin = new Date(dateFin);
    if (Number.isNaN(debut.getTime()) || Number.isNaN(fin.getTime())) {
      throw new BadRequestException('Les dates d\'absence sont invalides.');
    }
    if (fin < debut) {
      throw new BadRequestException('La date de fin doit etre posterieure ou egale a la date de debut.');
    }
  }

  private nettoyerValeur(valeur?: string) {
    if (valeur === undefined) {
      return undefined;
    }
    const nettoyee = valeur.trim();
    return nettoyee.length > 0 ? nettoyee : null;
  }

  private async verifierChevauchement(
    entrepriseId: string,
    employeId: string,
    dateDebut: Date,
    dateFin: Date,
    absenceIdExclue?: string,
  ) {
    const conflit = await this.prisma.absence.findFirst({
      where: {
        entrepriseId,
        employeId,
        supprimeLe: null,
        ...(absenceIdExclue ? { id: { not: absenceIdExclue } } : {}),
        dateDebut: { lte: dateFin },
        dateFin: { gte: dateDebut },
      },
      include: {
        employe: true,
      },
      orderBy: { dateDebut: 'asc' },
    });

    if (!conflit) {
      return;
    }

    throw new ConflictException(
      `Conflit de dates: ${conflit.employe.prenom} ${conflit.employe.nom} a deja une absence du ${conflit.dateDebut.toISOString().slice(0, 10)} au ${conflit.dateFin.toISOString().slice(0, 10)}.`,
    );
  }
}
