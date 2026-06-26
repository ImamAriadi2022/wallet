import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { SurveyResponse, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class SurveyResponseRepository extends BaseRepository<SurveyResponse, Prisma.SurveyResponseUncheckedCreateInput, Prisma.SurveyResponseUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.surveyResponse);
  }

  async findBySurveyAndUser(surveyId: string, userId: string) {
    return this.prisma.surveyResponse.findMany({ where: { surveyId, userId } });
  }

  async findBySurvey(surveyId: string) {
    return this.prisma.surveyResponse.findMany({ where: { surveyId } });
  }

  async hasUserResponded(surveyId: string, userId: string) {
    const count = await this.prisma.surveyResponse.count({ where: { surveyId, userId } });
    return count > 0;
  }
}
