import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';

import { IaController } from './ia.controller';
import { IaService } from './ia.service';

@Module({
  imports: [HttpModule],
  controllers: [IaController],
  providers: [IaService],
})
export class IaModule {}
