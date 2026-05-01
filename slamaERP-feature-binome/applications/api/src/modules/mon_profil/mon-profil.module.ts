import { Module } from '@nestjs/common';

import { MonProfilController } from './mon-profil.controller';
import { MonProfilService } from './mon-profil.service';

@Module({
  controllers: [MonProfilController],
  providers: [MonProfilService],
  exports: [MonProfilService],
})
export class MonProfilModule {}
