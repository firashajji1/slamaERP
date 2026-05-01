import { Module } from '@nestjs/common';

import { PrismaModule } from '../../commun/prisma/prisma.module';
import { ParametresController } from './parametres.controller';
import { ParametresService } from './parametres.service';

@Module({
  imports: [PrismaModule],
  controllers: [ParametresController],
  providers: [ParametresService],
  exports: [ParametresService],
})
export class ParametresModule {}
