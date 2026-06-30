import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { CategoryService } from '@/server/user/finance/CategoryService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { CategorySchema } from '@/shared/validators/finance/CategorySchema';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || undefined;
    const service = new CategoryService();
    const categories = await service.getAll(user.id, type);
    return NextResponse.json(successResponse(categories, 'Categories retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = CategorySchema.parse(body);
    const service = new CategoryService();
    const category = await service.create(user.id, data);
    return NextResponse.json(successResponse(category, 'Category created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
