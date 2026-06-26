import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { SurveyQuestion, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class SurveyQuestionRepository extends BaseRepository<SurveyQuestion, Prisma.SurveyQuestionUncheckedCreateInput, Prisma.SurveyQuestionUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.surveyQuestion);
  }

  async findBySurveyId(surveyId: string) {
    return this.prisma.surveyQuestion.findMany({
      where: { surveyId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findByIdAndSurvey(id: string, surveyId: string) {
    return this.prisma.surveyQuestion.findFirst({ where: { id, surveyId } });
  }

  async findMaxSortOrder(surveyId: string) {
    const result = await this.prisma.surveyQuestion.aggregate({ where: { surveyId }, _max: { sortOrder: true } });
    return result._max.sortOrder;
  }
}
