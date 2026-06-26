import { ProfileRepository } from "@/server/user/profile/ProfileRepository";
import { Profile } from '@prisma/client';

export class ProfileService {
  private repository: ProfileRepository;

  constructor() {
    this.repository = new ProfileRepository();
  }

  async getProfile(userId: string): Promise<Profile | null> {
    return this.repository.findByUserId(userId);
  }

  async updateProfile(userId: string, data: any): Promise<Profile> {
    return this.repository.upsert(userId, data);
  }
}
