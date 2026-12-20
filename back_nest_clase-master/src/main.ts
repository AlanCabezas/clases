import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const uploadsDirectory = join(process.cwd(), 'uploads');
  if (!existsSync(uploadsDirectory)) {
    mkdirSync(uploadsDirectory, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDirectory));

  const frontendOrigin = process.env.FRONTEND_ORIGIN;
  app.enableCors({
    origin: frontendOrigin
      ? [frontendOrigin]
      : [
          'http://localhost:4200',
          'http://127.0.0.1:4200',
          'http://localhost:4300',
          'http://127.0.0.1:4300',
        ],
  });

  // Class Validator
  app.useGlobalPipes(new ValidationPipe());

  // Swagger
  const config = new DocumentBuilder()
    .addBearerAuth()
    .setTitle('Backend API Nest')
    .setDescription('Backend API Nest')
    .setVersion('1.0')
    .addTag('Api Rest')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // Iniciar servidor (solo una vez)
  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
