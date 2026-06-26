import { SurveyRepository } from "@/server/admin/campaigns/SurveyRepository";
import { SurveyQuestionRepository } from "@/server/admin/campaigns/SurveyQuestionRepository";
import { SurveyResponseRepository } from "@/server/admin/campaigns/SurveyResponseRepository";
import { AppError } from "@/server/shared/errors/AppError";
import prisma from "@/server/shared/database/Prisma";
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";

export class SurveyService {
  private repository: SurveyRepository;
  private questionRepo: SurveyQuestionRepository;
  private responseRepo: SurveyResponseRepository;
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.repository = new SurveyRepository();
    this.questionRepo = new SurveyQuestionRepository();
    this.responseRepo = new SurveyResponseRepository();
    this.analytics = new AnalyticsTrackingService();
  }

  async getAll() {
    return this.repository.findAllWithQuestions();
  }

  async getActive() {
    return this.repository.findActiveSurveys();
  }

  async getById(id: string) {
    return this.repository.findByIdWithQuestions(id);
  }

  async create(data: any) {
    return this.repository.create(data);
  }

  async update(id: string, data: any) {
    const existing = await this.repository.findUnique({ where: { id } });
    if (!existing) return null;
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    const existing = await this.repository.findUnique({ where: { id } });
    if (!existing) return null;
    return this.repository.delete(id);
  }

  async addQuestion(surveyId: string, data: any) {
    const survey = await this.repository.findUnique({ where: { id: surveyId } });
    if (!survey) throw new AppError(404, 'Survey not found');
    const maxOrder = await this.questionRepo.findMaxSortOrder(surveyId);
    const sortOrder = data.sortOrder ?? (maxOrder !== null ? maxOrder + 1 : 0);
    return prisma.surveyQuestion.create({ data: { surveyId, ...data, sortOrder } });
  }

  async updateQuestion(id: string, surveyId: string, data: any) {
    const survey = await this.repository.findUnique({ where: { id: surveyId } });
    if (!survey) throw new AppError(404, 'Survey not found');
    const question = await this.questionRepo.findByIdAndSurvey(id, surveyId);
    if (!question) return null;
    return this.questionRepo.update(id, data);
  }

  async deleteQuestion(id: string, surveyId: string) {
    const survey = await this.repository.findUnique({ where: { id: surveyId } });
    if (!survey) throw new AppError(404, 'Survey not found');
    const question = await this.questionRepo.findByIdAndSurvey(id, surveyId);
    if (!question) return null;
    return this.questionRepo.delete(id);
  }

  async reorderQuestions(surveyId: string, questions: { id: string; order: number }[]) {
    const survey = await this.repository.findUnique({ where: { id: surveyId } });
    if (!survey) throw new AppError(404, 'Survey not found');
    await Promise.all(
      questions.map(q =>
        this.questionRepo.update(q.id, { sortOrder: q.order })
      )
    );
    return this.repository.findByIdWithQuestions(surveyId);
  }

  async deleteSubmission(id: string) {
    const existing = await prisma.surveyResponse.findUnique({ where: { id } });
    if (!existing) return null;
    return prisma.surveyResponse.delete({ where: { id } });
  }

  async respond(surveyId: string, userId: string, answers: { questionId: string; answer: string }[]) {
    const survey = await this.repository.findUnique({ where: { id: surveyId } });
    if (!survey) throw new AppError(404, 'Survey not found');

    const alreadyResponded = await this.responseRepo.hasUserResponded(surveyId, userId);
    if (alreadyResponded) throw new AppError(409, 'Already responded to this survey');

    const responses = await Promise.all(
      answers.map(a =>
        prisma.surveyResponse.create({ data: { surveyId, questionId: a.questionId, userId, answer: a.answer } })
      )
    );
    await this.analytics.trackUserEvent(userId, 'SURVEY_RESPONDED', 'COLLABORATION', { surveyId, responseCount: answers.length });
    return responses;
  }
}
