import { WishlistLinkRepository } from "@/server/user/wishlist/WishlistLinkRepository";
import { WishlistRepository } from "@/server/user/wishlist/WishlistRepository";
import { AppError } from "@/server/shared/errors/AppError";

export class WishlistLinkService {
  private repository: WishlistLinkRepository;
  private wishlistRepo: WishlistRepository;

  constructor() {
    this.repository = new WishlistLinkRepository();
    this.wishlistRepo = new WishlistRepository();
  }

  async getAllByWishlist(wishlistId: string, userId: string) {
    const wishlist = await this.wishlistRepo.findByIdAndUser(wishlistId, userId);
    if (!wishlist) throw new AppError(404, 'Wishlist not found');
    return this.repository.findByWishlistId(wishlistId);
  }

  async getById(id: string, wishlistId: string) {
    return this.repository.findByIdAndWishlist(id, wishlistId);
  }

  async create(wishlistId: string, userId: string, data: any) {
    const wishlist = await this.wishlistRepo.findByIdAndUser(wishlistId, userId);
    if (!wishlist) throw new AppError(404, 'Wishlist not found');
    return this.repository.create({ wishlistId, ...data });
  }

  async update(id: string, wishlistId: string, userId: string, data: any) {
    const wishlist = await this.wishlistRepo.findByIdAndUser(wishlistId, userId);
    if (!wishlist) throw new AppError(404, 'Wishlist not found');
    const link = await this.repository.findByIdAndWishlist(id, wishlistId);
    if (!link) return null;
    return this.repository.update(id, data);
  }

  async delete(id: string, wishlistId: string, userId: string) {
    const wishlist = await this.wishlistRepo.findByIdAndUser(wishlistId, userId);
    if (!wishlist) throw new AppError(404, 'Wishlist not found');
    const link = await this.repository.findByIdAndWishlist(id, wishlistId);
    if (!link) return null;
    return this.repository.delete(id);
  }
}
