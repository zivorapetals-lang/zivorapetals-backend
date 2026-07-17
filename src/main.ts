import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Ensure base uploads directory exists on disk to prevent static serve issues
  const uploadDir = path.resolve(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    // Sub-directories
    fs.mkdirSync(path.join(uploadDir, 'products'), { recursive: true });
    fs.mkdirSync(path.join(uploadDir, 'banners'), { recursive: true });
    fs.mkdirSync(path.join(uploadDir, 'testimonials'), { recursive: true });
    fs.mkdirSync(path.join(uploadDir, 'settings'), { recursive: true });
    fs.mkdirSync(path.join(uploadDir, 'screenshots'), { recursive: true });
  }

  // Load configuration
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3000;

  // Enable CORS
  app.enableCors();

  // Global Pipes, Filters, and Interceptors
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());

  // Swagger Setup
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Zivora Return Gifts API')
    .setDescription(
      'Backend REST API specification for the Zivora Return Gifts online catalog & admin panel.',
    )
    .setVersion('1.0')
    .addBearerAuth() // Registers default 'bearer' security scheme for @ApiBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api-docs', app, document);

  await app.listen(port);
  console.log(`Zivora backend application is running on: http://localhost:${port}`);
  console.log(`Swagger documentation is available at: http://localhost:${port}/api-docs`);
}
bootstrap();
