import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { AppModule } from './app.module.js';

/** "https://a.com, https://b.com/" -> ['https://a.com', 'https://b.com'] */
function parseOrigins(raw: string): string[] {
  return raw
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  // Di balik reverse proxy platform hosting (Render/Railway), IP asli klien ada di
  // header X-Forwarded-For. Tanpa ini ThrottlerGuard menganggap semua user = 1 IP proxy.
  if (config.get<string>('TRUST_PROXY', 'false') === 'true') {
    app.set('trust proxy', 1);
  }

  app.use(helmet());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const corsOrigins = parseOrigins(
    config.get<string>('CORS_ORIGINS', 'http://localhost:5173'),
  );
  app.enableCors({
    origin: corsOrigins,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  app.enableShutdownHooks();

  const port = Number(config.get<string>('PORT', '3000'));
  await app.listen(port, '0.0.0.0');
  logger.log(`Server listening on port ${port}, CORS origins: ${corsOrigins.join(', ')}`);
}
void bootstrap();
