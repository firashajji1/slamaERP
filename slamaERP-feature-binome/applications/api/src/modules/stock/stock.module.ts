import { Module } from '@nestjs/common';

import { PrismaModule } from '../../commun/prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { StockController } from './stock.controller';
import { StockImportService } from './stock-import.service';
import { StockService } from './stock.service';

@Module({
  imports: [PrismaModule, NotificationsModule],
  controllers: [StockController],
  providers: [StockService, StockImportService],
})
export class StockModule {}
