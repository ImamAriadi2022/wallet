import { NextRequest } from 'next/server';
import { UnauthorizedError } from '../errors/app-error';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
}

/**
 * Placeholder guard to authenticate requests.
 * In a full implementation, this decodes JWT/session credentials.
 */
export async function authGuard(req: NextRequest): Promise<AuthenticatedUser> {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or invalid Authorization header');
  }

  const token = authHeader.split(' ')[1];
  if (token === 'mock-expired-token') {
    throw new UnauthorizedError('Token has expired');
  }

  // Returning mock authenticated user details
  return {
    id: 'mock-user-id-12345',
    email: 'user@nexai.os',
    role: 'USER',
  };
}
