import { AIFeedbackRepository } from "@/server/shared/lib/AIFeedbackRepository";
import { AppError } from "@/server/shared/errors/AppError";

export class AIFeedbackService {
  private repository: AIFeedbackRepository;

  constructor() {
    this.repository = new AIFeedbackRepository();
  }

  async getAll() {
    return this.repository.findMany({
      include: { user: { select: { id: true, username: true, name: true, avatar: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(id: string) {
    const feedback = await this.repository.findUnique({
      where: { id },
      include: { user: { select: { id: true, username: true, name: true, avatar: true } } },
    });
    if (!feedback) throw new AppError(404, 'Feedback not found');
    return feedback;
  }

  async create(data: { userId: string; feature?: string; originalPrompt?: string; originalResponse?: string; editedResponse?: string; feedback?: string; rating?: number }) {
    return this.repository.create(data);
  }

  async getByUserId(userId: string) {
    return this.repository.findByUserId(userId);
  }
}
