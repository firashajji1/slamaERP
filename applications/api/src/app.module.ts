import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { PrismaModule } from './commun/prisma/prisma.module';
import { JwtAuthGuard } from './commun/segurite/jwt-auth.guard';
import { PermissionsGuard } from './commun/segurite/permissions.guard';
import { AuthentificationModule } from './modules/authentification/authentification.module';
import { AutorisationsModule } from './modules/autorisations/autorisations.module';
import { EmployesModule } from './modules/employes/employes.module';
import { IaModule } from './modules/ia/ia.module';
import { JournalAuditModule } from './modules/journal_audit/journal-audit.module';
import { ModulesMetiersModule } from './modules/modules_metiers/modules-metiers.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { UtilisateursModule } from './modules/utilisateurs/utilisateurs.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    HttpModule,
    JwtModule.register({}),
    PrismaModule,
    AuthentificationModule,
    UtilisateursModule,
    EmployesModule,
    ModulesMetiersModule,
    AutorisationsModule,
    JournalAuditModule,
    NotificationsModule,
    IaModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
    JwtAuthGuard,
    PermissionsGuard,
  ],
})
export class AppModule {}
