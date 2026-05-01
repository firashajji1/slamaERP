import { Module } from '@nestjs/common';

import { PrismaModule } from '../../commun/prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { VentesController } from './ventes.controller';
import { VentesService } from './ventes.service';

@Module({
  imports: [PrismaModule, NotificationsModule],
  controllers: [VentesController],
  providers: [VentesService],
})
export class VentesModule {}
