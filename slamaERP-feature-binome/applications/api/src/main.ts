import { mkdirSync } from 'fs';
import { join } from 'path';
import { ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import express from 'express';

import { AppModule } from './app.module';
import { HttpExceptionFilter } from './commun/filtres/http-exception.filter';
import { JournalAuditInterceptor } from './commun/intercepteurs/journal-audit.interceptor';
import { PrismaService } from './commun/prisma/prisma.service';
import { JournalAuditService } from './modules/journal_audit/journal-audit.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const prismaService = app.get(PrismaService);
  await prismaService.enableShutdownHooks(app);

  app.setGlobalPrefix('api');
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(
    new JournalAuditInterceptor(app.get(JournalAuditService), app.get(Reflector)),
  );
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    credentials: true,
  });

  const uploadsPath = join(process.cwd(), 'uploads');
  const profilsPath = join(uploadsPath, 'profils');
  mkdirSync(profilsPath, { recursive: true });
  app.use('/uploads', express.static(uploadsPath));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('slamaERP API')
    .setDescription('API du socle ERP')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT_API ?? 3000);
}

void bootstrap();
