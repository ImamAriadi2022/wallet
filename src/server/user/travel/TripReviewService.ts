import { TripReviewRepository } from "@/server/user/travel/TripReviewRepository";
import { TripRepository } from "@/server/user/travel/TripRepository";
import { AppError } from "@/server/shared/errors/AppError";

export class TripReviewService {
  private repository: TripReviewRepository;
  private tripRepo: TripRepository;

  constructor() {
    this.repository = new TripReviewRepository();
    this.tripRepo = new TripRepository();
  }

  async getByTrip(tripId: string, userId: string) {
    const trip = await this.tripRepo.findByIdAndUser(tripId, userId);
    if (!trip) throw new AppError(404, 'Trip not found');
    return this.repository.findByTripId(tripId);
  }

  async upsert(tripId: string, userId: string, data: any) {
    const trip = await this.tripRepo.findByIdAndUser(tripId, userId);
    if (!trip) throw new AppError(404, 'Trip not found');
    return this.repository.upsertByTripId(tripId, data);
  }

  async delete(id: string, tripId: string, userId: string) {
    const trip = await this.tripRepo.findByIdAndUser(tripId, userId);
    if (!trip) throw new AppError(404, 'Trip not found');
    const review = await this.repository.findByIdAndTrip(id, tripId);
    if (!review) return null;
    return this.repository.delete(id);
  }
}
