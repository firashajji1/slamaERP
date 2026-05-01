import { Module } from '@nestjs/common';

import { PrismaModule } from '../../commun/prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { AchatsController } from './achats.controller';
import { AchatsService } from './achats.service';
import { FournisseursImportService } from './fournisseurs-import.service';

@Module({
  imports: [PrismaModule, NotificationsModule],
  controllers: [AchatsController],
  providers: [AchatsService, FournisseursImportService],
})
export class AchatsModule {}
