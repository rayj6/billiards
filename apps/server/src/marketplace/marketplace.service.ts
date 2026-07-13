import { Injectable } from '@nestjs/common';
import {
  ErrorCode,
  LIMITS,
  MarketplaceListing,
  MarketplaceListingStatus,
  PaginatedResponse,
} from '@ting/shared';
import { FirebaseService } from '../firebase/firebase.service';
import { COLLECTIONS } from '../config/collections';
import { docToData, nowIso, paginatedMemoryQuery } from '../common/utils';
import { notFound, forbidden, badRequest } from '../common/api.exception';
import { CreateListingDto, UpdateListingDto } from './dto/marketplace.dto';
import { AuthUser } from '../auth/interfaces/auth-user.interface';

@Injectable()
export class MarketplaceService {
  constructor(private readonly firebase: FirebaseService) {}

  async create(authUser: AuthUser, dto: CreateListingDto): Promise<MarketplaceListing> {
    if (dto.images.length > LIMITS.MAX_IMAGES_PER_LISTING) {
      throw badRequest(
        ErrorCode.INVALID_MEDIA,
        `Maximum ${LIMITS.MAX_IMAGES_PER_LISTING} images allowed`,
      );
    }

    const now = nowIso();
    const ref = this.firebase.collection(COLLECTIONS.MARKETPLACE_LISTINGS).doc();

    const listing: MarketplaceListing = {
      id: ref.id,
      sellerId: authUser.id,
      name: dto.name.trim(),
      price: dto.price,
      currency: LIMITS.DEFAULT_CURRENCY,
      images: dto.images,
      address: dto.address,
      latitude: dto.latitude,
      longitude: dto.longitude,
      status: MarketplaceListingStatus.ACTIVE,
      createdAt: now,
      updatedAt: now,
    };

    await ref.set(listing);
    return listing;
  }

  async findById(id: string): Promise<MarketplaceListing> {
    const doc = await this.firebase
      .doc(COLLECTIONS.MARKETPLACE_LISTINGS, id)
      .get();
    if (!doc.exists) {
      throw notFound('Listing not found');
    }
    return docToData<MarketplaceListing>(doc.id, doc.data());
  }

  async update(
    authUser: AuthUser,
    id: string,
    dto: UpdateListingDto,
  ): Promise<MarketplaceListing> {
    const listing = await this.findById(id);
    if (listing.sellerId !== authUser.id) {
      throw forbidden('You can only edit your own listings');
    }

    const updates: Record<string, unknown> = { updatedAt: nowIso() };
    if (dto.name !== undefined) updates.name = dto.name;
    if (dto.price !== undefined) updates.price = dto.price;
    if (dto.images !== undefined) updates.images = dto.images;
    if (dto.address !== undefined) updates.address = dto.address;

    await this.firebase.doc(COLLECTIONS.MARKETPLACE_LISTINGS, id).update(updates);
    return this.findById(id);
  }

  async markSold(authUser: AuthUser, id: string): Promise<MarketplaceListing> {
    const listing = await this.findById(id);
    if (listing.sellerId !== authUser.id) {
      throw forbidden('You can only update your own listings');
    }

    await this.firebase.doc(COLLECTIONS.MARKETPLACE_LISTINGS, id).update({
      status: MarketplaceListingStatus.SOLD,
      updatedAt: nowIso(),
    });

    return this.findById(id);
  }

  async remove(authUser: AuthUser, id: string): Promise<void> {
    const listing = await this.findById(id);
    if (listing.sellerId !== authUser.id) {
      throw forbidden('You can only remove your own listings');
    }

    await this.firebase.doc(COLLECTIONS.MARKETPLACE_LISTINGS, id).update({
      status: MarketplaceListingStatus.REMOVED,
      updatedAt: nowIso(),
    });
  }

  async save(userId: string, listingId: string): Promise<void> {
    await this.findById(listingId);
    await this.firebase
      .doc(COLLECTIONS.SAVED_LISTINGS, `${userId}_${listingId}`)
      .set({ userId, listingId, createdAt: nowIso() });
  }

  async unsave(userId: string, listingId: string): Promise<void> {
    await this.firebase
      .doc(COLLECTIONS.SAVED_LISTINGS, `${userId}_${listingId}`)
      .delete();
  }

  async list(
    filters: { sellerId?: string; status?: MarketplaceListingStatus },
    cursor?: string,
    limit: number = LIMITS.MARKETPLACE_PAGE_SIZE,
  ): Promise<PaginatedResponse<MarketplaceListing>> {
    const memoryFilters: Array<{
      field: string;
      op: '==';
      value: unknown;
    }> = [
      {
        field: 'status',
        op: '==',
        value: filters.status ?? MarketplaceListingStatus.ACTIVE,
      },
    ];

    if (filters.sellerId) {
      memoryFilters.push({
        field: 'sellerId',
        op: '==',
        value: filters.sellerId,
      });
    }

    return paginatedMemoryQuery<MarketplaceListing>({
      firebase: this.firebase,
      collection: COLLECTIONS.MARKETPLACE_LISTINGS,
      filters: memoryFilters,
      orderField: 'createdAt',
      orderDirection: 'desc',
      limit,
      cursor,
    });
  }
}
