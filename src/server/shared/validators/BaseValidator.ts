import { z } from 'zod';
import { ValidationError } from "@/server/shared/errors/AppError";

/**
 * Base validator class using Zod schema validation
 */
export abstract class BaseValidator<T> {
  constructor(protected schema: z.ZodSchema<T>) {}

  /**
   * Validates target object against Zod schema.
   * Throws ValidationError if validation fails.
   */
  validate(data: unknown): T {
    const result = this.schema.safeParse(data);
    if (!result.success) {
      throw new ValidationError(result.error);
    }
    return result.data;
  }
}
