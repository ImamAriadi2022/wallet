import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Survey, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class SurveyRepository extends BaseRepository<Survey, Prisma.SurveyUncheckedCreateInput, Prisma.SurveyUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.survey);
  }

  async findAllWithQuestions() {
    return this.prisma.survey.findMany({
      include: { questions: { orderBy: { sortOrder: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findActiveSurveys() {
    const now = new Date();
    return this.prisma.survey.findMany({
      where: { isActive: true, AND: [{ OR: [{ startDate: null }, { startDate: { lte: now } }] }, { OR: [{ endDate: null }, { endDate: { gte: now } }] }] },
      include: { questions: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  async findByIdWithQuestions(id: string) {
    return this.prisma.survey.findUnique({
      where: { id },
      include: { questions: { orderBy: { sortOrder: 'asc' } } },
    });
  }
}
