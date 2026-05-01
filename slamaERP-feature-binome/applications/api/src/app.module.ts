import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { PrismaModule } from './commun/prisma/prisma.module';
import { JwtAuthGuard } from './commun/segurite/jwt-auth.guard';
import { PermissionsGuard } from './commun/segurite/permissions.guard';
import { AbsencesModule } from './modules/absences/absences.module';
import { AchatsModule } from './modules/achats/achats.module';
import { AuthentificationModule } from './modules/authentification/authentification.module';
import { AutorisationsModule } from './modules/autorisations/autorisations.module';
import { DepartementsModule } from './modules/departements/departements.module';
import { EmployesModule } from './modules/employes/employes.module';
import { IaModule } from './modules/ia/ia.module';
import { JournalAuditModule } from './modules/journal_audit/journal-audit.module';
import { MonProfilModule } from './modules/mon_profil/mon-profil.module';
import { ModulesMetiersModule } from './modules/modules_metiers/modules-metiers.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ArticlesModule } from './modules/articles/articles.module';
import { ParametresModule } from './modules/parametres/parametres.module';
import { RechercheModule } from './modules/recherche/recherche.module';
import { MesTachesModule } from './modules/mes_taches/mes-taches.module';
import { StockModule } from './modules/stock/stock.module';
import { UtilisateursModule } from './modules/utilisateurs/utilisateurs.module';
import { VentesModule } from './modules/ventes/ventes.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    HttpModule,
    JwtModule.register({}),
    PrismaModule,
    AuthentificationModule,
    UtilisateursModule,
    EmployesModule,
    DepartementsModule,
    AbsencesModule,
    AchatsModule,
    MonProfilModule,
    ModulesMetiersModule,
    AutorisationsModule,
    JournalAuditModule,
    NotificationsModule,
    IaModule,
    ArticlesModule,
    ParametresModule,
    RechercheModule,
    MesTachesModule,
    StockModule,
    VentesModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
    JwtAuthGuard,
    PermissionsGuard,
  ],
})
export class AppModule {}
