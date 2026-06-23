import { NextResponse } from 'next/server';
import { AppError } from '../errors/app-error';
import { errorResponse } from './response';

/**
 * Handles errors thrown in API routes and returns standardized JSON response.
 */
export function handleError(error: unknown) {
  console.error('[API Error]:', error);

  if (error instanceof AppError) {
    return NextResponse.json(
      errorResponse(error.message, error.errors || null),
      { status: error.statusCode }
    );
  }

  // Fallback for native errors or unhandled exceptions
  const message = error instanceof Error ? error.message : 'An unexpected error occurred';
  return NextResponse.json(
    errorResponse('Internal Server Error', { details: message }),
    { status: 500 }
  );
}
