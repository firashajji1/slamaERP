import { Module } from '@nestjs/common';

import { PrismaModule } from '../../commun/prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { ArticlesImportService } from './articles-import.service';
import { ArticlesController } from './articles.controller';
import { ArticlesService } from './articles.service';

@Module({
  imports: [PrismaModule, NotificationsModule],
  controllers: [ArticlesController],
  providers: [ArticlesService, ArticlesImportService],
})
export class ArticlesModule {}
