import { Module } from '@nestjs/common';

import { ModulesMetiersController } from './modules-metiers.controller';
import { ModulesMetiersService } from './modules-metiers.service';

@Module({
  controllers: [ModulesMetiersController],
  providers: [ModulesMetiersService],
  exports: [ModulesMetiersService],
})
export class ModulesMetiersModule {}
