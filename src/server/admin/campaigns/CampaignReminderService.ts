import prisma from "@/server/shared/database/Prisma";
import { ReminderSchedulerService } from "@/server/user/notifications/ReminderSchedulerService";
import { schedulerLockService } from "@/server/admin/system/SchedulerLockService";

export class CampaignReminderService {
  private scheduler: ReminderSchedulerService;

  constructor() {
    this.scheduler = new ReminderSchedulerService();
  }

  async processFeedbackReminders() {
    const acquired = await schedulerLockService.acquire('campaign-reminder');
    if (!acquired) return;
    const now = new Date();
    const campaigns = await prisma.campaign.findMany({
      where: {
        type: 'FEEDBACK',
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
    });

    if (campaigns.length === 0) return;

    const users = await prisma.user.findMany({
      select: { id: true },
    });

    for (const user of users) {
      for (const campaign of campaigns) {
        // Check if user already submitted feedback for this campaign
        const existingFeedback = await prisma.feedback.findFirst({
          where: { userId: user.id, /* campaignId: campaign.id */ },
        });
        if (existingFeedback) continue;

        // Schedule 12:00 and 21:00 reminders
        const today = new Date();
        const noon = new Date(today);
        noon.setHours(12, 0, 0, 0);
        const evening = new Date(today);
        evening.setHours(21, 0, 0, 0);

        if (now < noon) {
          await this.scheduler.scheduleCampaignReminder(user.id, 'TASK', campaign.id, campaign.name, noon);
        }
        if (now < evening) {
          await this.scheduler.scheduleCampaignReminder(user.id, 'TASK', campaign.id, campaign.name, evening);
        }
      }
    }
  }

  async processTestimonialReminders() {
    const acquired = await schedulerLockService.acquire('campaign-reminder');
    if (!acquired) return;
    const now = new Date();
    const campaigns = await prisma.campaign.findMany({
      where: {
        type: 'TESTIMONIAL',
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
    });

    if (campaigns.length === 0) return;

    const users = await prisma.user.findMany({
      select: { id: true },
    });

    for (const user of users) {
      for (const campaign of campaigns) {
        // Check if user already submitted testimonial
        const existingTestimonial = await prisma.testimonial.findFirst({
          where: { userId: user.id },
        });
        if (existingTestimonial) continue;

        const today = new Date();
        const noon = new Date(today);
        noon.setHours(12, 0, 0, 0);
        const evening = new Date(today);
        evening.setHours(21, 0, 0, 0);

        if (now < noon) {
          await this.scheduler.scheduleCampaignReminder(user.id, 'GOAL', campaign.id, campaign.name, noon);
        }
        if (now < evening) {
          await this.scheduler.scheduleCampaignReminder(user.id, 'GOAL', campaign.id, campaign.name, evening);
        }
      }
    }
  }

  async processSurveyReminders() {
    const acquired = await schedulerLockService.acquire('campaign-reminder');
    if (!acquired) return;
    const now = new Date();
    const surveys = await prisma.survey.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
    });

    if (surveys.length === 0) return;

    const users = await prisma.user.findMany({
      select: { id: true },
    });

    for (const user of users) {
      for (const survey of surveys) {
        // Check if user already responded
        const existingResponse = await prisma.surveyResponse.findFirst({
          where: { userId: user.id, surveyId: survey.id },
        });
        if (existingResponse) continue;

        const today = new Date();
        const noon = new Date(today);
        noon.setHours(12, 0, 0, 0);
        const evening = new Date(today);
        evening.setHours(21, 0, 0, 0);

        if (now < noon) {
          await this.scheduler.scheduleCampaignReminder(user.id, 'TASK', survey.id, survey.title, noon);
        }
        if (now < evening) {
          await this.scheduler.scheduleCampaignReminder(user.id, 'TASK', survey.id, survey.title, evening);
        }
      }
    }
  }
}
