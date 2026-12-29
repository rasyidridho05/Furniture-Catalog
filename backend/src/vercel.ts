import type { IncomingMessage, ServerResponse } from 'node:http';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';

type ExpressHandler = (req: IncomingMessage, res: ServerResponse) => unknown;

let cachedHandler: Promise<ExpressHandler> | null = null;

async function getHandler(): Promise<ExpressHandler> {
  if (!cachedHandler) {
    cachedHandler = (async () => {
      const app = await NestFactory.create<NestExpressApplication>(AppModule);
      configureApp(app);
      await app.init();
      return app.getHttpAdapter().getInstance() as ExpressHandler;
    })();
  }
  return cachedHandler;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  try {
    const expressHandler = await getHandler();
    return expressHandler(req, res);
  } catch (err) {
    // Jangan simpan Promise yang gagal agar request berikutnya bisa mencoba ulang.
    cachedHandler = null;
    throw err;
  }
}
