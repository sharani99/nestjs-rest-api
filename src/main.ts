import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.enableCors({
    origin: 'http://localhost:3001',
  });

  const port = config.get<number>('PORT') ?? 3000;
  const serverUrl = config.get<string>('DOMAIN') ?? `http://localhost:${port}`;

  const swagger = new DocumentBuilder()
    .setTitle('NestJS REST API')
    .setDescription(
      'Kullanici, urun, yorum, mail ve dosya yukleme API dokumani.',
    )
    .addServer(serverUrl)
    .setLicense('MIT License', 'https://opensource.org/licenses/MIT')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swagger);

  SwaggerModule.setup('api/swagger', app, document);

  await app.listen(port);
  console.log(`API ${port} portunda calisiyor.`);
}
bootstrap();
