import prisma from "@/server/shared/database/Prisma"
import { AppError } from "@/server/shared/errors/AppError"
import { AuditLogService } from "@/server/admin/audit/AuditLogService"
import type { SharedContent } from "@/types"

type SharedContentRow = any

type ShareStatus = SharedContent["status"]

function formatDate(value: Date) {
  return value.toISOString().replace("T", " ").slice(0, 16)
}

function toSharedContent(row: SharedContentRow): SharedContent {
  return {
    id: row.id,
    resourceId: row.resourceId,
    type: row.resourceType as SharedContent["type"],
    title: row.title,
    owner: row.owner,
    shareUrl: row.shareUrl ?? undefined,
    payload: row.payload ? (row.payload as Record<string, unknown>) : undefined,
    moderationNote: row.moderationNote ?? undefined,
    sharedAt: formatDate(row.sharedAt),
    views: row.views,
    status: row.status as ShareStatus,
    createdById: row.createdById ?? undefined,
    updatedAt: row.updatedAt.toISOString(),
  }
}

export class PublicShareService {
  private auditLog = new AuditLogService()
  private db = prisma as any

  async listAdmin() {
    const rows = await this.db.sharedContent.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
          },
        },
      },
      orderBy: { sharedAt: "desc" },
    })

    return rows.map(toSharedContent)
  }

  async upsertShare(input: {
    resourceType: string
    resourceId: string
    title: string
    owner: string
    shareUrl?: string | null
    payload?: unknown
    userId?: string | null
  }) {
    const existing = await this.db.sharedContent.findUnique({
      where: {
        resourceType_resourceId: {
          resourceType: input.resourceType,
          resourceId: input.resourceId,
        },
      },
    })

    const record = await this.db.sharedContent.upsert({
      where: {
        resourceType_resourceId: {
          resourceType: input.resourceType,
          resourceId: input.resourceId,
        },
      },
      create: {
        resourceType: input.resourceType,
        resourceId: input.resourceId,
        title: input.title,
        owner: input.owner,
        shareUrl: input.shareUrl ?? null,
        payload: input.payload as any,
        createdById: input.userId ?? null,
        status: "VISIBLE",
      },
      update: {
        title: input.title,
        owner: input.owner,
        shareUrl: input.shareUrl ?? null,
        payload: input.payload as any,
        createdById: input.userId ?? null,
        status: existing?.status ?? "VISIBLE",
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
          },
        },
      },
    })

    return toSharedContent(record)
  }

  async incrementView(resourceType: string, resourceId: string) {
    const existing = await this.db.sharedContent.findUnique({
      where: {
        resourceType_resourceId: {
          resourceType,
          resourceId,
        },
      },
    })

    if (!existing) {
      throw new AppError(404, "Shared content not found")
    }

    const updated = await this.db.sharedContent.update({
      where: { id: existing.id },
      data: { views: { increment: 1 } },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
          },
        },
      },
    })

    return toSharedContent(updated)
  }

  async updateModeration(id: string, patch: { status?: ShareStatus; moderationNote?: string | null }, adminId?: string) {
    const existing = await this.db.sharedContent.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
          },
        },
      },
    })

    if (!existing) {
      throw new AppError(404, "Shared content not found")
    }

    const updated = await this.db.sharedContent.update({
      where: { id },
      data: {
        ...(patch.status ? { status: patch.status } : {}),
        ...(patch.moderationNote !== undefined ? { moderationNote: patch.moderationNote } : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
          },
        },
      },
    })

    await this.auditLog.log({
      userId: adminId,
      action: "SHARED_CONTENT_MODERATED",
      resource: "SharedContent",
      resourceId: id,
      metadata: {
        resourceType: existing.resourceType,
        resourceId: existing.resourceId,
        title: existing.title,
        previousStatus: existing.status,
        nextStatus: updated.status,
      },
    })

    return toSharedContent(updated)
  }
}
