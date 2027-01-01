import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { authGuard } from "@/server/shared/auth/AuthGuard"
import { successResponse } from "@/server/shared/utils/Response"
import { handleError } from "@/server/shared/utils/ErrorHandler"
import { PublicShareService } from "@/server/admin/social/PublicShareService"

const service = new PublicShareService()

const PublicShareSchema = z.object({
  resourceType: z.enum(["GOAL", "TRIP"]),
  resourceId: z.string().min(1),
  title: z.string().min(1),
  owner: z.string().min(1),
  shareUrl: z.string().url().optional().nullable(),
  payload: z.any().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req)
    const body = await req.json()
    const payload = PublicShareSchema.parse(body)
    const record = await service.upsertShare({
      ...payload,
      userId: user.id,
    })
    return NextResponse.json(successResponse(record, "Shared content saved successfully"))
  } catch (error) {
    return handleError(error)
  }
}
