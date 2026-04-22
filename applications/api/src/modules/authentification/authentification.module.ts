import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { AuthentificationController } from './authentification.controller';
import { AuthentificationService } from './authentification.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [PassportModule, JwtModule.register({})],
  controllers: [AuthentificationController],
  providers: [AuthentificationService, JwtStrategy],
  exports: [AuthentificationService],
})
export class AuthentificationModule {}
