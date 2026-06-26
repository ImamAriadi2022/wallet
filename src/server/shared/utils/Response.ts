export interface SuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: any;
}

export interface ErrorResponse {
  success: false;
  message: string;
  error: any;
}

/**
 * Formats a successful API response
 */
export function successResponse<T>(data: T, message = 'Success', meta?: any): SuccessResponse<T> {
  return {
    success: true,
    message,
    data,
    meta,
  };
}

/**
 * Formats an error API response
 */
export function errorResponse(message: string, error: any = {}): ErrorResponse {
  return {
    success: false,
    message,
    error,
  };
}
