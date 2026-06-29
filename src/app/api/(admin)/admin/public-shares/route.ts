import { NextRequest, NextResponse } from "next/server"
import { authGuard } from "@/server/shared/auth/AuthGuard"
import { adminGuard } from "@/server/shared/permissions/AdminGuard"
import { successResponse } from "@/server/shared/utils/Response"
import { handleError } from "@/server/shared/utils/ErrorHandler"
import { PublicShareService } from "@/server/admin/social/PublicShareService"

const service = new PublicShareService()

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req)
    adminGuard(user)
    const records = await service.listAdmin()
    return NextResponse.json(successResponse(records, "Shared contents retrieved successfully"))
  } catch (error) {
    return handleError(error)
  }
}
