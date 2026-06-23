import { AppError } from '../errors/app-error';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export class RateLimitService {
  private store: Map<string, RateLimitEntry> = new Map();
  private cleanupInterval: NodeJS.Timeout;

  constructor() {
    this.cleanupInterval = setInterval(() => this.cleanup(), 60000);
  }

  private cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (entry.resetAt <= now) this.store.delete(key);
    }
  }

  async check(key: string, maxRequests: number, windowMs: number) {
    const now = Date.now();
    const entry = this.store.get(key);

    if (!entry || entry.resetAt <= now) {
      this.store.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, remaining: maxRequests - 1, resetAt: now + windowMs };
    }

    if (entry.count >= maxRequests) {
      throw new AppError(429, 'Too many requests. Please try again later.');
    }

    entry.count++;
    return { allowed: true, remaining: maxRequests - entry.count, resetAt: entry.resetAt };
  }

  async getRemaining(key: string, maxRequests: number, _windowMs: number) {
    const now = Date.now();
    const entry = this.store.get(key);
    if (!entry || entry.resetAt <= now) return maxRequests;
    return Math.max(0, maxRequests - entry.count);
  }

  destroy() {
    clearInterval(this.cleanupInterval);
  }
}

export const rateLimitService = new RateLimitService();
