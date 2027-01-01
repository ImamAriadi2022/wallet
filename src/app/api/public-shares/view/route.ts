import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { successResponse } from "@/server/shared/utils/Response"
import { handleError } from "@/server/shared/utils/ErrorHandler"
import { PublicShareService } from "@/server/admin/social/PublicShareService"

const service = new PublicShareService()

const ViewSchema = z.object({
  resourceType: z.enum(["GOAL", "TRIP"]),
  resourceId: z.string().min(1),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const payload = ViewSchema.parse(body)
    const record = await service.incrementView(payload.resourceType, payload.resourceId)
    return NextResponse.json(successResponse(record, "Share view counted"))
  } catch (error) {
    return handleError(error)
  }
}
