import { Injectable } from '@nestjs/common';
import {
  MarketplaceListingStatus,
  MeetupStatus,
  PostStatus,
  UserStatus,
} from '@ting/shared';
import { FirebaseService } from '../firebase/firebase.service';
import { COLLECTIONS } from '../config/collections';
import { docToData, paginatedMemoryQuery } from '../common/utils';

@Injectable()
export class SearchService {
  constructor(private readonly firebase: FirebaseService) {}

  async search(query: string, type = 'all', limit = 20) {
    const prefix = query.trim().toLowerCase();
    if (!prefix) {
      return { users: [], posts: [], meetups: [], marketplace: [] };
    }

    const results: Record<string, unknown[]> = {
      users: [],
      posts: [],
      meetups: [],
      marketplace: [],
    };

    if (type === 'all' || type === 'users') {
      const usersSnap = await this.firebase
        .collection(COLLECTIONS.USERS)
        .where('searchPrefixes', 'array-contains', prefix)
        .where('status', '==', UserStatus.ACTIVE)
        .limit(limit)
        .get();
      results.users = usersSnap.docs.map((d) => docToData(d.id, d.data()));
    }

    if (type === 'all' || type === 'posts') {
      const postsSnap = await this.firebase
        .collection(COLLECTIONS.POSTS)
        .where('hashtags', 'array-contains', prefix.replace('#', ''))
        .where('status', '==', PostStatus.ACTIVE)
        .limit(limit)
        .get();
      results.posts = postsSnap.docs.map((d) => docToData(d.id, d.data()));
    }

    if (type === 'all' || type === 'meetups') {
      const meetupResult = await paginatedMemoryQuery<{
        title: string;
      }>({
        firebase: this.firebase,
        collection: COLLECTIONS.MEETUPS,
        filters: [{ field: 'status', op: '==', value: MeetupStatus.OPEN }],
        orderField: 'startTime',
        orderDirection: 'asc',
        limit,
        overfetchMultiplier: 10,
      });
      results.meetups = meetupResult.items.filter((meetup) =>
        meetup.title.toLowerCase().includes(prefix),
      );
    }

    if (type === 'all' || type === 'marketplace') {
      const listingResult = await paginatedMemoryQuery<{
        name: string;
      }>({
        firebase: this.firebase,
        collection: COLLECTIONS.MARKETPLACE_LISTINGS,
        filters: [
          {
            field: 'status',
            op: '==',
            value: MarketplaceListingStatus.ACTIVE,
          },
        ],
        orderField: 'createdAt',
        orderDirection: 'desc',
        limit,
        overfetchMultiplier: 10,
      });
      results.marketplace = listingResult.items.filter((listing) =>
        listing.name.toLowerCase().includes(prefix),
      );
    }

    return results;
  }
}
