import { z } from 'zod';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public errors?: any
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(zodError: z.ZodError) {
    // Format Zod field errors into a readable key-value structure
    const formattedErrors = zodError.flatten().fieldErrors;
    super(400, 'Validation failed', formattedErrors);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(404, message);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized access') {
    super(401, message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden access') {
    super(403, message);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Conflict occurred') {
    super(409, message);
  }
}

export class InternalServerError extends AppError {
  constructor(message = 'Internal server error', originalError?: any) {
    super(500, message, originalError);
  }
}
