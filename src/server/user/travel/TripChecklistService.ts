import { TripChecklistRepository } from "@/server/user/travel/TripChecklistRepository";
import { TripRepository } from "@/server/user/travel/TripRepository";
import { AppError } from "@/server/shared/errors/AppError";

export class TripChecklistService {
  private repository: TripChecklistRepository;
  private tripRepo: TripRepository;

  constructor() {
    this.repository = new TripChecklistRepository();
    this.tripRepo = new TripRepository();
  }

  async getAllByTrip(tripId: string, userId: string) {
    const trip = await this.tripRepo.findByIdAndUser(tripId, userId);
    if (!trip) throw new AppError(404, 'Trip not found');
    return this.repository.findByTripId(tripId);
  }

  async getById(id: string, tripId: string) {
    return this.repository.findByIdAndTrip(id, tripId);
  }

  async create(tripId: string, userId: string, data: any) {
    const trip = await this.tripRepo.findByIdAndUser(tripId, userId);
    if (!trip) throw new AppError(404, 'Trip not found');
    return this.repository.create({ tripId, ...data });
  }

  async update(id: string, tripId: string, userId: string, data: any) {
    const trip = await this.tripRepo.findByIdAndUser(tripId, userId);
    if (!trip) throw new AppError(404, 'Trip not found');
    const item = await this.repository.findByIdAndTrip(id, tripId);
    if (!item) return null;
    return this.repository.update(id, data);
  }

  async delete(id: string, tripId: string, userId: string) {
    const trip = await this.tripRepo.findByIdAndUser(tripId, userId);
    if (!trip) throw new AppError(404, 'Trip not found');
    const item = await this.repository.findByIdAndTrip(id, tripId);
    if (!item) return null;
    return this.repository.delete(id);
  }
}
