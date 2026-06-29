export interface MarketplaceLinkDTO {
  name: string
  url: string
}

export interface OfflineStoreDTO {
  name: string
  location: string
  contact?: string
  notes?: string
}

export interface WishlistLinkDTO {
  id: string
  platform: string
  url: string
}

export interface CreateWishlistDTO {
  title: string
  description?: string | null
  targetPrice?: number
  currentPrice?: number
  savedAmount?: number
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  status?: 'PLANNING' | 'SAVING' | 'READY_TO_BUY' | 'PURCHASED' | 'CANCELLED'
  purchaseTargetDate?: string | null
  storeName?: string | null
  storeType?: string | null
  storeLocation?: string | null
  notes?: string | null
  marketplaceLinks?: MarketplaceLinkDTO[]
  offlineStore?: OfflineStoreDTO | null
}

export interface UpdateWishlistDTO {
  title?: string
  description?: string | null
  targetPrice?: number
  currentPrice?: number
  savedAmount?: number
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  status?: 'PLANNING' | 'SAVING' | 'READY_TO_BUY' | 'PURCHASED' | 'CANCELLED'
  purchaseTargetDate?: string | null
  storeName?: string | null
  storeType?: string | null
  storeLocation?: string | null
  notes?: string | null
  marketplaceLinks?: MarketplaceLinkDTO[]
  offlineStore?: OfflineStoreDTO | null
}

export interface WishlistResponseDTO {
  id: string
  userId: string
  title: string
  description: string | null
  targetPrice: number
  currentPrice: number
  savedAmount: number
  priority: string
  status: string
  purchaseTargetDate: Date | null
  storeName: string | null
  storeType: string | null
  storeLocation: string | null
  notes: string | null
  marketplaceLinks: MarketplaceLinkDTO[]
  offlineStore: OfflineStoreDTO | null
  links: WishlistLinkDTO[]
  createdAt: Date
  updatedAt: Date
}

export interface WishlistFilterDTO {
  userId?: string
  status?: string
  priority?: string
  storeType?: string
  search?: string
  page?: number
  limit?: number
}
