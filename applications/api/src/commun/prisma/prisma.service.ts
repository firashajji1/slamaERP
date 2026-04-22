import { INestApplication, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async enableShutdownHooks(app: INestApplication) {
    const fermerApplication = async () => {
      await app.close();
    };

    process.once('beforeExit', fermerApplication);
    process.once('SIGINT', fermerApplication);
    process.once('SIGTERM', fermerApplication);
  }
}
