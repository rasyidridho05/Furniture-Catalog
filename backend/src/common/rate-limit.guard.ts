import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

export interface RateLimitRule {
  limit: number;
  ttl: number;
}

const RATE_LIMIT_KEY = 'rate_limit_rule';
const DEFAULT_RULE: RateLimitRule = { limit: 60, ttl: 60_000 };

/**
 * Pengganti ringan `@Throttle()` dari `@nestjs/throttler` (yang masih CJS dan
 * memicu ERR_REQUIRE_ESM dengan NestJS v12 di runtime serverless).
 */
export const Throttle = (options: { default: RateLimitRule }) =>
  SetMetadata(RATE_LIMIT_KEY, options.default);

interface Bucket {
  count: number;
  resetAt: number;
}

interface HttpRequestLike {
  ip?: string;
  method?: string;
  path?: string;
  url?: string;
  socket?: { remoteAddress?: string };
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly buckets = new Map<string, Bucket>();

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    if (context.getType() !== 'http') return true;

    const rule =
      this.reflector.getAllAndOverride<RateLimitRule>(RATE_LIMIT_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? DEFAULT_RULE;

    const req = context.switchToHttp().getRequest<HttpRequestLike>();
    const ip = req.ip ?? req.socket?.remoteAddress ?? 'unknown';
    const route = `${req.method ?? 'GET'}:${req.path ?? req.url ?? '/'}`;
    const key = `${ip}|${route}`;
    const now = Date.now();

    const current = this.buckets.get(key);
    if (!current || now >= current.resetAt) {
      this.buckets.set(key, { count: 1, resetAt: now + rule.ttl });
      this.prune(now);
      return true;
    }

    if (current.count >= rule.limit) {
      throw new HttpException(
        'Terlalu banyak percobaan. Silakan coba lagi nanti.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    current.count += 1;
    return true;
  }

  private prune(now: number) {
    if (this.buckets.size < 1000) return;
    for (const [k, v] of this.buckets) {
      if (now >= v.resetAt) this.buckets.delete(k);
    }
  }
}
