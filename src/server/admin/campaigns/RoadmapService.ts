import { randomUUID } from 'crypto';
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";

interface RoadmapVote {
  userId: string;
  interest: 'INTERESTED' | 'NOT_INTERESTED';
}

interface RoadmapFeature {
  id: string;
  title: string;
  description: string;
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  category: string;
  votes: RoadmapVote[];
  createdAt: string;
  updatedAt: string;
}

const features = new Map<string, RoadmapFeature>();

export class RoadmapService {
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.analytics = new AnalyticsTrackingService();
  }

  async getAll() {
    return Array.from(features.values());
  }

  async getById(id: string) {
    return features.get(id) || null;
  }

  async create(userId: string, data: { title: string; description?: string | null; category?: string }) {
    const now = new Date().toISOString();
    const feature: RoadmapFeature = {
      id: randomUUID(),
      title: data.title,
      description: data.description ?? '',
      status: 'PLANNED',
      category: data.category ?? 'OTHER',
      votes: [],
      createdAt: now,
      updatedAt: now,
    };
    features.set(feature.id, feature);
    await this.analytics.trackUserEvent(userId, 'ROADMAP_FEATURE_CREATED', 'COLLABORATION', { featureId: feature.id, title: feature.title });
    return feature;
  }

  async update(id: string, data: { title?: string; description?: string | null; status?: string; category?: string }) {
    const existing = features.get(id);
    if (!existing) return null;
    const updated = {
      ...existing,
      title: data.title ?? existing.title,
      description: data.description !== undefined ? (data.description ?? '') : existing.description,
      category: data.category ?? existing.category,
      status: data.status as RoadmapFeature['status'] || existing.status,
      updatedAt: new Date().toISOString(),
    };
    features.set(id, updated);
    return updated;
  }

  async delete(id: string) {
    const existing = features.get(id);
    if (!existing) return null;
    features.delete(id);
    return existing;
  }

  async vote(id: string, userId: string, interest: 'INTERESTED' | 'NOT_INTERESTED') {
    const existing = features.get(id);
    if (!existing) return null;
    const existingVoteIndex = existing.votes.findIndex(v => v.userId === userId);
    const votes = [...existing.votes];
    if (existingVoteIndex >= 0) {
      votes[existingVoteIndex] = { userId, interest };
    } else {
      votes.push({ userId, interest });
    }
    const updated = {
      ...existing,
      votes,
      updatedAt: new Date().toISOString(),
    };
    features.set(id, updated);
    await this.analytics.trackUserEvent(userId, 'ROADMAP_VOTE_CAST', 'COLLABORATION', { featureId: id, interest });
    return updated;
  }
}
