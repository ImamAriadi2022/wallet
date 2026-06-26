import { NextResponse } from 'next/server';
import { AppError, ValidationError } from "@/server/shared/errors/AppError";
import { errorResponse } from "@/server/shared/utils/Response";
import { logger } from "@/server/shared/logger/Logger";
import { z } from 'zod';

function scrubSecrets(obj: any): any {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(item => scrubSecrets(item));
  }
  const scrubbed = { ...obj };
  const sensitiveKeys = ['password', 'passwordHash', 'pinHash', 'token', 'tokenHash', 'credential', 'publicKey', 'secret', 'key'];
  for (const key of Object.keys(scrubbed)) {
    if (sensitiveKeys.some(k => key.toLowerCase().includes(k))) {
      scrubbed[key] = '***REDACTED***';
    } else if (typeof scrubbed[key] === 'object') {
      scrubbed[key] = scrubSecrets(scrubbed[key]);
    }
  }
  return scrubbed;
}

/**
 * Handles errors thrown in API routes and returns standardized JSON response.
 */
export function handleError(error: unknown, req?: any, payload?: any) {
  if (error instanceof z.ZodError) {
    const endpoint = req ? (typeof req === 'string' ? req : req.url) : 'unknown';
    const method = req && typeof req !== 'string' ? req.method : 'POST/PUT';
    const scrubbedPayload = payload ? scrubSecrets(payload) : undefined;

    const issues = error.issues.map(issue => ({
      path: issue.path.join('.'),
      message: issue.message,
      expected: (issue as any).expected,
      received: (issue as any).received,
      code: issue.code
    }));

    logger.error('VALIDATION', `${method} ${endpoint}`, {
      issues,
      payload: scrubbedPayload,
    });

    const validationErr = new ValidationError(error);
    return NextResponse.json(
      errorResponse(validationErr.message, validationErr.errors || null),
      { status: 400 }
    );
  }

  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const message = error instanceof Error ? error.message : 'An unexpected error occurred';

  logger.error('API', `${statusCode} ${message}`, {
    error: error instanceof Error ? { name: error.name, message: error.message, stack: error.stack?.substring(0, 300) } : error,
    endpoint: req ? (typeof req === 'string' ? req : req.url) : undefined,
    method: req && typeof req !== 'string' ? req.method : undefined,
  });

  if (error instanceof AppError) {
    return NextResponse.json(
      errorResponse(error.message, error.errors || null),
      { status: error.statusCode }
    );
  }

  return NextResponse.json(
    errorResponse('Internal Server Error', { details: message }),
    { status: 500 }
  );
}
