import { Rank, UserStatus, UserRole, MeetupStatus, PostStatus, ConversationType, MessageType, MarketplaceListingStatus } from './enums';
export interface User {
    id: string;
    firebaseUid: string;
    email: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    coverUrl?: string;
    bio?: string;
    rank: Rank;
    area?: string;
    latitude?: number;
    longitude?: number;
    followersCount: number;
    followingCount: number;
    postsCount: number;
    meetupsCreatedCount: number;
    role: UserRole;
    onboardingRequired: boolean;
    createdAt: string;
    updatedAt: string;
    lastActiveAt?: string;
    status: UserStatus;
}
export interface AuthorSnapshot {
    id: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    rank: Rank;
}
export interface PostMedia {
    type: 'image' | 'video';
    url: string;
    thumbnailUrl?: string;
    width?: number;
    height?: number;
    duration?: number;
}
export interface Post {
    id: string;
    authorId: string;
    authorSnapshot?: AuthorSnapshot;
    text?: string;
    media?: PostMedia[];
    hashtags?: string[];
    mentions?: string[];
    location?: {
        latitude: number;
        longitude: number;
        name?: string;
    };
    likeCount: number;
    commentCount: number;
    shareCount: number;
    createdAt: string;
    updatedAt: string;
    visibility: 'public';
    status: PostStatus;
}
export interface Meetup {
    id: string;
    hostId: string;
    title: string;
    description?: string;
    startTime: string;
    address: string;
    latitude?: number;
    longitude?: number;
    requiredPlayers: number;
    memberCount: number;
    minRank: Rank;
    maxRank: Rank;
    status: MeetupStatus;
    conversationId?: string;
    area?: string;
    geohash?: string;
    createdAt: string;
    updatedAt: string;
}
export interface MarketplaceListing {
    id: string;
    sellerId: string;
    name: string;
    price: number;
    currency: string;
    images: string[];
    address: string;
    latitude?: number;
    longitude?: number;
    status: MarketplaceListingStatus;
    createdAt: string;
    updatedAt: string;
}
export interface Conversation {
    id: string;
    type: ConversationType;
    title?: string;
    avatarUrl?: string;
    meetupId?: string;
    directKey?: string;
    lastMessageId?: string;
    lastMessagePreview?: string;
    lastMessageSenderId?: string;
    lastMessageAt?: string;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
}
export interface Message {
    id: string;
    conversationId: string;
    senderId: string;
    clientMessageId?: string;
    type: MessageType;
    text?: string;
    media?: PostMedia[];
    file?: {
        url: string;
        name: string;
        mimeType: string;
        size: number;
    };
    voice?: {
        url: string;
        duration: number;
    };
    replyToMessageId?: string;
    forwardedFromMessageId?: string;
    reactions?: Record<string, string[]>;
    editedAt?: string;
    deletedForEveryoneAt?: string;
    createdAt: string;
}
export interface PaginatedResponse<T> {
    items: T[];
    nextCursor?: string;
    hasMore: boolean;
}
export interface Notification {
    id: string;
    userId: string;
    type: string;
    actorId?: string;
    entityType?: string;
    entityId?: string;
    title: string;
    body: string;
    isRead: boolean;
    createdAt: string;
}
//# sourceMappingURL=types.d.ts.map