import { NextRequest, NextResponse } from "next/server"
import { authGuard } from "@/server/shared/auth/AuthGuard"
import { adminGuard } from "@/server/shared/permissions/AdminGuard"
import { AIFeedbackService } from "@/server/shared/lib/AIFeedbackService"
import { successResponse } from "@/server/shared/utils/Response"
import { handleError } from "@/server/shared/utils/ErrorHandler"

function toLearningLog(row: any) {
  return {
    id: row.id,
    timestamp: new Date(row.createdAt).toISOString().replace("T", " ").slice(0, 16),
    promptType: row.feature || "OTHER",
    feature: row.feature || "OTHER",
    originalOutput: row.originalResponse || row.originalPrompt || "",
    revisedOutput: row.editedResponse || row.feedback || "",
    rating: row.rating,
    feedback: row.feedback || undefined,
  }
}

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req)
    adminGuard(user)
    const service = new AIFeedbackService()
    const records = await service.getAll()
    return NextResponse.json(successResponse(records.map(toLearningLog), "AI feedback logs retrieved successfully"))
  } catch (error) {
    return handleError(error)
  }
}
