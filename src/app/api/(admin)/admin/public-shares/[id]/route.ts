import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { authGuard } from "@/server/shared/auth/AuthGuard"
import { adminGuard } from "@/server/shared/permissions/AdminGuard"
import { successResponse } from "@/server/shared/utils/Response"
import { handleError } from "@/server/shared/utils/ErrorHandler"
import { PublicShareService } from "@/server/admin/social/PublicShareService"

const service = new PublicShareService()

const UpdateSchema = z.object({
  status: z.enum(["VISIBLE", "HIDDEN", "ARCHIVED"]).optional(),
  moderationNote: z.string().optional().nullable(),
})

export async function PUT(req: NextRequest, { params }: any) {
  try {
    const admin = await authGuard(req)
    adminGuard(admin)
    const body = await req.json()
    const patch = UpdateSchema.parse(body)
    const record = await service.updateModeration(params.id, patch, admin.id)
    return NextResponse.json(successResponse(record, "Shared content updated successfully"))
  } catch (error) {
    return handleError(error)
  }
}
