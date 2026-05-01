import { Module } from '@nestjs/common';

import { PrismaModule } from '../../commun/prisma/prisma.module';
import { RechercheController } from './recherche.controller';
import { RechercheService } from './recherche.service';

@Module({
  imports: [PrismaModule],
  controllers: [RechercheController],
  providers: [RechercheService],
})
export class RechercheModule {}
