import { Module } from '@nestjs/common';

import { PrismaModule } from '../../commun/prisma/prisma.module';
import { MesTachesController } from './mes-taches.controller';
import { MesTachesService } from './mes-taches.service';

@Module({
  imports: [PrismaModule],
  controllers: [MesTachesController],
  providers: [MesTachesService],
})
export class MesTachesModule {}
