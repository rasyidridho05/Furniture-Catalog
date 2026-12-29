import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';

/** "https://a.com, https://b.com/" -> ['https://a.com', 'https://b.com'] */
export function parseOrigins(raw: string): string[] {
  return raw
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

/**
 * Konfigurasi bersama untuk mode server biasa (main.ts) dan Vercel serverless (vercel.ts).
 */
export function configureApp(app: NestExpressApplication): {
  config: ConfigService;
  corsOrigins: string[];
} {
  const config = app.get(ConfigService);

  // Di balik reverse proxy platform hosting (Vercel/Render/Railway), IP asli klien ada di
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

  return { config, corsOrigins };
}
