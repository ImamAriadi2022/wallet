import { AIQuotaService } from './ai-quota.service';
import { AIUsageService } from './ai-usage.service';
import { PromptRegistryService } from './prompt-registry.service';
import { AuditLogService } from './audit-log.service';
import { AppError } from '../errors/app-error';

export class AIExecutionService {
  private quotaService: AIQuotaService;
  private usageService: AIUsageService;
  private promptService: PromptRegistryService;
  private auditLog: AuditLogService;

  constructor() {
    this.quotaService = new AIQuotaService();
    this.usageService = new AIUsageService();
    this.promptService = new PromptRegistryService();
    this.auditLog = new AuditLogService();
  }

  async execute(userId: string, feature: string, input: string) {
    const { allowed, remaining } = await this.quotaService.checkQuota(userId);
    if (!allowed) throw new AppError(429, 'Daily AI quota exhausted');
    const prompt = await this.promptService.getActivePrompt(feature);
    // In a real implementation, this would call an AI provider (e.g., OpenAI).
    // For now, we return a mock response and track the usage.
    const mockResponse = `Mock AI response for "${feature}" with prompt "${prompt.name}"`;
    await this.quotaService.consumeQuota(userId);
    const usage = await this.usageService.trackUsage(userId, {
      feature,
      promptType: prompt.name,
      inputLength: input.length,
      outputLength: mockResponse.length,
      tokens: Math.ceil((input.length + mockResponse.length) / 4),
    });
    await this.auditLog.log({ userId, action: 'AI_EXECUTED', resource: 'AIUsage', resourceId: usage.id, metadata: { feature, promptType: prompt.name, tokens: Math.ceil((input.length + mockResponse.length) / 4) } });
    return { response: mockResponse, remaining: remaining - 1 };
  }
}
