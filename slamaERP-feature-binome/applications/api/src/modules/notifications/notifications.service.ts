import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ModuleNotification, NiveauNotification, Prisma } from '@prisma/client';

import { PaginationDto } from '../../commun/dto/pagination.dto';
import { PrismaService } from '../../commun/prisma/prisma.service';

type ProfilNotification = {
  sub: string;
  entrepriseId: string;
  roleGlobalCodes?: string[];
  rolesModules?: Array<{ module?: string }>;
};

type NotificationCreateBase = {
  entrepriseId: string;
  titre: string;
  message: string;
  module?: ModuleNotification;
  niveau?: NiveauNotification;
  type?: string;
  lien?: string | null;
  donneesJson?: Record<string, unknown> | null;
};

type NotificationScopeInput = NotificationCreateBase & {
  utilisateurId?: string | null;
  roleGlobalCode?: string | null;
  moduleMetierCode?: string | null;
  pourTous?: boolean;
};

type NotificationInput = {
  entrepriseId: string;
  utilisateurIds: string[];
  titre: string;
  message: string;
  module?: ModuleNotification;
  type?: string;
  niveau?: NiveauNotification;
  lienCible?: string | null;
  donneesJson?: Record<string, unknown> | null;
};

type NotifierParPermissionInput = Omit<NotificationInput, 'utilisateurIds'> & {
  permission?: string;
  codeModule?: string;
};

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async lister(utilisateurCourant: ProfilNotification, query: PaginationDto) {
    const page = Math.max(1, Number(query.page) || 1);
    const limite = Math.max(1, Number(query.limite) || 10);

    try {
      const visibleQuery = this.construireWhereVisibilite(utilisateurCourant, query.recherche);
      const [notifications, total] = await this.prisma.$transaction([
        this.prisma.notification.findMany({
          where: visibleQuery,
          include: {
            lectures: {
              where: { utilisateurId: utilisateurCourant.sub },
              take: 1,
            },
          },
          orderBy: [{ creeLe: 'desc' }],
          skip: (page - 1) * limite,
          take: limite,
        }),
        this.prisma.notification.count({ where: visibleQuery }),
      ]);

      const items = notifications.map((notification) =>
        this.formaterNotification(notification, utilisateurCourant.sub),
      );

      const nonLues = await this.compterNonLues(utilisateurCourant);

      return {
        items,
        total,
        nonLues,
        page,
        limite,
        totalPages: Math.ceil(total / limite) || 1,
      };
    } catch (error) {
      if (this.estErreurSchemaNotification(error)) {
        this.logger.error(
          `Notifications indisponibles pour l utilisateur ${utilisateurCourant.sub}: schema non synchronise`,
          error instanceof Error ? error.stack : undefined,
        );
        return {
          items: [],
          total: 0,
          nonLues: 0,
          page,
          limite,
          totalPages: 1,
        };
      }

      throw error;
    }
  }

  async compteurNonLues(utilisateurCourant: ProfilNotification) {
    const nonLues = await this.compterNonLues(utilisateurCourant);
    return { nonLues };
  }

  async creer(entrepriseId: string, utilisateurId: string, titre: string, message: string) {
    return this.createForUser({
      entrepriseId,
      utilisateurId,
      titre,
      message,
    });
  }

  async marquerCommeLu(id: string, utilisateurCourant: ProfilNotification) {
    const notification = await this.trouverNotificationVisible(id, utilisateurCourant);

    await this.prisma.$transaction(async (tx) => {
      await tx.notificationLecture.upsert({
        where: {
          notificationId_utilisateurId: {
            notificationId: notification.id,
            utilisateurId: utilisateurCourant.sub,
          },
        },
        update: {
          lu: true,
          luLe: new Date(),
        },
        create: {
          notificationId: notification.id,
          utilisateurId: utilisateurCourant.sub,
          lu: true,
          luLe: new Date(),
        },
      });

      if (notification.utilisateurId === utilisateurCourant.sub) {
        await tx.notification.update({
          where: { id: notification.id },
          data: {
            etat: 'LU',
            luLe: new Date(),
          },
        });
      }
    });

    return { success: true };
  }

  async toutMarquerCommeLu(utilisateurCourant: ProfilNotification) {
    const visible = await this.prisma.notification.findMany({
      where: this.construireWhereVisibilite(utilisateurCourant),
      select: {
        id: true,
        utilisateurId: true,
      },
    });

    if (visible.length === 0) {
      return { success: true };
    }

    await this.prisma.$transaction(async (tx) => {
      for (const notification of visible) {
        await tx.notificationLecture.upsert({
          where: {
            notificationId_utilisateurId: {
              notificationId: notification.id,
              utilisateurId: utilisateurCourant.sub,
            },
          },
          update: {
            lu: true,
            luLe: new Date(),
          },
          create: {
            notificationId: notification.id,
            utilisateurId: utilisateurCourant.sub,
            lu: true,
            luLe: new Date(),
          },
        });
      }

      await tx.notification.updateMany({
        where: {
          id: {
            in: visible
              .filter((item) => item.utilisateurId === utilisateurCourant.sub)
              .map((item) => item.id),
          },
        },
        data: {
          etat: 'LU',
          luLe: new Date(),
        },
      });
    });

    return { success: true };
  }

  async createForUser(input: NotificationCreateBase & { utilisateurId: string }) {
    return this.creerNotificationUnique({
      ...input,
      utilisateurId: input.utilisateurId,
      roleGlobalCode: null,
      moduleMetierCode: null,
      pourTous: false,
    });
  }

  async createForRole(input: NotificationCreateBase & { roleGlobalCode: string }) {
    return this.creerNotificationUnique({
      ...input,
      utilisateurId: null,
      roleGlobalCode: input.roleGlobalCode,
      moduleMetierCode: null,
      pourTous: false,
    });
  }

  async createForModule(input: NotificationCreateBase & { moduleMetierCode: string }) {
    return this.creerNotificationUnique({
      ...input,
      utilisateurId: null,
      roleGlobalCode: null,
      moduleMetierCode: input.moduleMetierCode,
      pourTous: false,
    });
  }

  async createForAllEmployees(input: NotificationCreateBase) {
    return this.creerNotificationUnique({
      ...input,
      utilisateurId: null,
      roleGlobalCode: null,
      moduleMetierCode: null,
      pourTous: true,
    });
  }

  async createSystem(input: NotificationCreateBase) {
    return this.createForRole({
      ...input,
      roleGlobalCode: 'SUPER_ADMIN',
    });
  }

  async findForCurrentUser(utilisateurCourant: ProfilNotification, page = 1, limite = 8) {
    return this.lister(utilisateurCourant, { page, limite });
  }

  async markAsRead(notificationId: string, userId: string, entrepriseId: string, roleGlobalCodes: string[] = [], modules: string[] = []) {
    return this.marquerCommeLu(notificationId, {
      sub: userId,
      entrepriseId,
      roleGlobalCodes,
      rolesModules: modules.map((module) => ({ module })),
    });
  }

  async markAllAsRead(userId: string, entrepriseId: string, roleGlobalCodes: string[] = [], modules: string[] = []) {
    return this.toutMarquerCommeLu({
      sub: userId,
      entrepriseId,
      roleGlobalCodes,
      rolesModules: modules.map((module) => ({ module })),
    });
  }

  async countUnread(userId: string, entrepriseId: string, roleGlobalCodes: string[] = [], modules: string[] = []) {
    return this.compteurNonLues({
      sub: userId,
      entrepriseId,
      roleGlobalCodes,
      rolesModules: modules.map((module) => ({ module })),
    });
  }

  async notifierParPermissionOuModule(input: NotifierParPermissionInput) {
    if (input.codeModule) {
      return this.createForModule({
        entrepriseId: input.entrepriseId,
        moduleMetierCode: input.codeModule,
        titre: input.titre,
        message: input.message,
        module: input.module,
        niveau: input.niveau,
        type: input.type,
        lien: input.lienCible ?? null,
        donneesJson: input.donneesJson ?? null,
      });
    }

    if (input.permission) {
      const utilisateurs = await this.trouverUtilisateursParPermission(input.entrepriseId, input.permission);
      return this.creerEnLot({
        ...input,
        utilisateurIds: utilisateurs,
      });
    }

    return { count: 0 };
  }

  async creerEnLot(input: NotificationInput) {
    const utilisateurIds = Array.from(new Set(input.utilisateurIds.filter(Boolean)));
    if (utilisateurIds.length === 0) {
      return { count: 0 };
    }

    let count = 0;
    for (const utilisateurId of utilisateurIds) {
      const resultat = await this.createForUser({
        entrepriseId: input.entrepriseId,
        utilisateurId,
        titre: input.titre,
        message: input.message,
        module: input.module,
        niveau: input.niveau,
        type: input.type,
        lien: input.lienCible ?? null,
        donneesJson: input.donneesJson ?? null,
      });

      if (resultat) {
        count += 1;
      }
    }

    return { count };
  }

  private async compterNonLues(utilisateurCourant: ProfilNotification) {
    const notifications = await this.prisma.notification.findMany({
      where: this.construireWhereVisibilite(utilisateurCourant),
      select: {
        id: true,
        utilisateurId: true,
        etat: true,
        lectures: {
          select: {
            utilisateurId: true,
            lu: true,
          },
          where: { utilisateurId: utilisateurCourant.sub },
          take: 1,
        },
      },
    });

    return notifications.reduce((total, notification) => {
      const lu = this.estNotificationLue(notification, utilisateurCourant.sub);
      return total + (lu ? 0 : 1);
    }, 0);
  }

  private async trouverNotificationVisible(id: string, utilisateurCourant: ProfilNotification) {
    const notification = await this.prisma.notification.findFirst({
      where: {
        id,
        ...this.construireWhereVisibilite(utilisateurCourant),
      },
      include: {
        lectures: {
          where: { utilisateurId: utilisateurCourant.sub },
          take: 1,
        },
      },
    });

    if (!notification) {
      throw new NotFoundException('Notification introuvable');
    }

    return notification;
  }

  private construireWhereVisibilite(utilisateurCourant: ProfilNotification, recherche?: string): Prisma.NotificationWhereInput {
    const roleGlobalCodes = utilisateurCourant.roleGlobalCodes ?? [];
    const modules = (utilisateurCourant.rolesModules ?? [])
      .map((item) => item?.module)
      .filter((item): item is string => Boolean(item));
    const superAdmin = roleGlobalCodes.includes('SUPER_ADMIN');

    return {
      entrepriseId: utilisateurCourant.entrepriseId,
      ...(recherche
        ? {
            OR: [
              { titre: { contains: recherche, mode: 'insensitive' } },
              { message: { contains: recherche, mode: 'insensitive' } },
              { type: { contains: recherche, mode: 'insensitive' } },
            ],
          }
        : {}),
      AND: [
        {
          OR: [
            { utilisateurId: utilisateurCourant.sub },
            { pourTous: true },
            ...(roleGlobalCodes.length > 0 ? [{ roleGlobalCode: { in: roleGlobalCodes } }] : []),
            ...(modules.length > 0 ? [{ moduleMetierCode: { in: modules } }] : []),
            ...(superAdmin ? [{ utilisateurId: null }] : []),
          ],
        },
      ],
    };
  }

  private estNotificationLue(
    notification: {
      utilisateurId: string | null;
      etat: 'NON_LU' | 'LU';
      lectures?: Array<{ utilisateurId: string; lu: boolean }>;
    },
    utilisateurId: string,
  ) {
    const lecture = notification.lectures?.find((item) => item.utilisateurId === utilisateurId);
    if (lecture) {
      return lecture.lu;
    }

    return notification.utilisateurId === utilisateurId && notification.etat === 'LU';
  }

  private formaterNotification(
    notification: Prisma.NotificationGetPayload<{
      include: {
        lectures: true;
      };
    }>,
    utilisateurId: string,
  ) {
    const lu = this.estNotificationLue(notification, utilisateurId);
    const lecture = notification.lectures.find((item) => item.utilisateurId === utilisateurId);

    return {
      id: notification.id,
      titre: notification.titre,
      message: notification.message,
      module: notification.module,
      niveau: notification.niveau,
      type: notification.type,
      lien: notification.lienCible,
      lienCible: notification.lienCible,
      lu,
      etat: lu ? 'LU' : 'NON_LU',
      creeLe: notification.creeLe,
      luLe: lecture?.luLe ?? (notification.utilisateurId === utilisateurId ? notification.luLe : null),
      utilisateurId: notification.utilisateurId,
      roleGlobalCode: notification.roleGlobalCode,
      moduleMetierCode: notification.moduleMetierCode,
      pourTous: notification.pourTous,
    };
  }

  private async creerNotificationUnique(input: NotificationScopeInput) {
    const debutJour = new Date();
    debutJour.setHours(0, 0, 0, 0);
    const finJour = new Date(debutJour);
    finJour.setDate(finJour.getDate() + 1);

    const cible = {
      utilisateurId: input.utilisateurId ?? null,
      roleGlobalCode: input.roleGlobalCode ?? null,
      moduleMetierCode: input.moduleMetierCode ?? null,
      pourTous: input.pourTous ?? false,
    };

    const existante = await this.prisma.notification.findFirst({
      where: {
        entrepriseId: input.entrepriseId,
        titre: input.titre,
        message: input.message,
        module: input.module ?? ModuleNotification.SYSTEME,
        type: input.type ?? 'GENERALE',
        lienCible: input.lien ?? null,
        creeLe: { gte: debutJour, lt: finJour },
        ...cible,
      },
    });

    if (existante) {
      return existante;
    }

    return this.prisma.notification.create({
      data: {
        entrepriseId: input.entrepriseId,
        utilisateurId: input.utilisateurId ?? null,
        roleGlobalCode: input.roleGlobalCode ?? null,
        moduleMetierCode: input.moduleMetierCode ?? null,
        pourTous: input.pourTous ?? false,
        titre: input.titre,
        message: input.message,
        module: input.module ?? ModuleNotification.SYSTEME,
        type: input.type ?? 'GENERALE',
        niveau: input.niveau ?? NiveauNotification.INFO,
        lienCible: input.lien ?? null,
        donneesJson: (input.donneesJson ?? undefined) as Prisma.InputJsonValue | undefined,
        etat: input.utilisateurId ? 'NON_LU' : 'NON_LU',
      },
    });
  }

  private async trouverUtilisateursParPermission(entrepriseId: string, permissionCode: string) {
    const [moduleCible, action] = permissionCode.split('.');
    const utilisateurs = await this.prisma.utilisateur.findMany({
      where: {
        entrepriseId,
        actif: true,
        supprimeLe: null,
        OR: [
          {
            affectationsRoleGlobal: {
              some: {
                actif: true,
                roleGlobal: {
                  permissions: {
                    some: {
                      permission: { moduleCible, action },
                    },
                  },
                },
              },
            },
          },
          {
            affectationsModule: {
              some: {
                actif: true,
                roleModule: {
                  permissions: {
                    some: {
                      permission: { moduleCible, action },
                    },
                  },
                },
              },
            },
          },
        ],
      },
      select: { id: true },
    });

    return utilisateurs.map((item) => item.id);
  }

  private estErreurSchemaNotification(error: unknown) {
    const erreurPrisma = error as {
      code?: string;
      meta?: { modelName?: string; table?: string; column?: string };
      message?: string;
    } | null;

    return (
      Boolean(erreurPrisma) &&
      ['P2021', 'P2022'].includes(erreurPrisma?.code ?? '') &&
      (erreurPrisma?.meta?.modelName === 'Notification' ||
        erreurPrisma?.meta?.modelName === 'NotificationLecture' ||
        String(erreurPrisma?.meta?.table ?? '').includes('notification') ||
        String(erreurPrisma?.meta?.column ?? '').includes('notification') ||
        String(erreurPrisma?.message ?? '').includes('notification'))
    );
  }
}
