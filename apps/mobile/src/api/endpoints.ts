import { apiRequest } from './client';
import type {
  User,
  Post,
  Meetup,
  MarketplaceListing,
  Conversation,
  Message,
  Notification,
  PaginatedResponse,
  Comment,
  MeetupMember,
  OnboardingPayload,
  CreatePostPayload,
  CreateMeetupPayload,
  CreateListingPayload,
  SignedUploadResponse,
  SearchResults,
} from './types';
import { FeedType } from './types';

export const authApi = {
  me: () => apiRequest<User>('/auth/me'),
  sync: () => apiRequest<User>('/auth/sync', { method: 'POST' }),
};

export const profileApi = {
  onboarding: (data: OnboardingPayload) =>
    apiRequest<User>('/profiles/onboarding', { method: 'POST', body: data }),
  updateMe: (data: Partial<OnboardingPayload & { bio?: string; coverUrl?: string }>) =>
    apiRequest<User>('/profiles/me', { method: 'PATCH', body: data }),
};

export const feedApi = {
  get: (type: FeedType, cursor?: string) =>
    apiRequest<PaginatedResponse<Post>>('/feed', {
      params: { type, cursor },
    }),
};

export const postsApi = {
  get: (id: string) => apiRequest<Post>(`/posts/${id}`),
  create: (data: CreatePostPayload) =>
    apiRequest<Post>('/posts', { method: 'POST', body: data }),
  like: (id: string) => apiRequest<void>(`/posts/${id}/like`, { method: 'POST' }),
  unlike: (id: string) => apiRequest<void>(`/posts/${id}/like`, { method: 'DELETE' }),
  getComments: (id: string, cursor?: string) =>
    apiRequest<PaginatedResponse<Comment>>(`/posts/${id}/comments`, {
      params: { cursor },
    }),
  addComment: (id: string, text: string, parentCommentId?: string) =>
    apiRequest<Comment>(`/posts/${id}/comments`, {
      method: 'POST',
      body: { text, parentCommentId },
    }),
  save: (id: string) => apiRequest<void>(`/posts/${id}/save`, { method: 'POST' }),
  unsave: (id: string) => apiRequest<void>(`/posts/${id}/save`, { method: 'DELETE' }),
};

export const meetupsApi = {
  list: (cursor?: string, status?: string) =>
    apiRequest<PaginatedResponse<Meetup>>('/meetups', { params: { cursor, status } }),
  nearby: (latitude: number, longitude: number, cursor?: string) =>
    apiRequest<PaginatedResponse<Meetup>>('/meetups/nearby', {
      params: { latitude, longitude, cursor },
    }),
  tonight: (cursor?: string) =>
    apiRequest<PaginatedResponse<Meetup>>('/meetups/tonight', { params: { cursor } }),
  today: (cursor?: string) =>
    apiRequest<PaginatedResponse<Meetup>>('/meetups/today', { params: { cursor } }),
  upcoming: (cursor?: string) =>
    apiRequest<PaginatedResponse<Meetup>>('/meetups/upcoming', { params: { cursor } }),
  missingPlayers: (cursor?: string) =>
    apiRequest<PaginatedResponse<Meetup>>('/meetups/missing-players', { params: { cursor } }),
  get: (id: string) => apiRequest<Meetup>(`/meetups/${id}`),
  create: (data: CreateMeetupPayload) =>
    apiRequest<Meetup>('/meetups', { method: 'POST', body: data }),
  join: (id: string) => apiRequest<Meetup>(`/meetups/${id}/join`, { method: 'POST' }),
  leave: (id: string) => apiRequest<void>(`/meetups/${id}/leave`, { method: 'POST' }),
  cancel: (id: string) => apiRequest<Meetup>(`/meetups/${id}/cancel`, { method: 'POST' }),
  getMembers: (id: string) => apiRequest<MeetupMember[]>(`/meetups/${id}/members`),
};

export const marketplaceApi = {
  list: (cursor?: string) =>
    apiRequest<PaginatedResponse<MarketplaceListing>>('/marketplace', { params: { cursor } }),
  nearby: (latitude: number, longitude: number, cursor?: string) =>
    apiRequest<PaginatedResponse<MarketplaceListing>>('/marketplace/nearby', {
      params: { latitude, longitude, cursor },
    }),
  get: (id: string) => apiRequest<MarketplaceListing>(`/marketplace/${id}`),
  create: (data: CreateListingPayload) =>
    apiRequest<MarketplaceListing>('/marketplace', { method: 'POST', body: data }),
  markSold: (id: string) =>
    apiRequest<MarketplaceListing>(`/marketplace/${id}/sold`, { method: 'POST' }),
  remove: (id: string) =>
    apiRequest<void>(`/marketplace/${id}`, { method: 'DELETE' }),
  save: (id: string) =>
    apiRequest<void>(`/marketplace/${id}/save`, { method: 'POST' }),
  unsave: (id: string) =>
    apiRequest<void>(`/marketplace/${id}/save`, { method: 'DELETE' }),
};

export const conversationsApi = {
  list: (cursor?: string) =>
    apiRequest<PaginatedResponse<Conversation>>('/conversations', { params: { cursor } }),
  get: (id: string) => apiRequest<Conversation>(`/conversations/${id}`),
  createDirect: (userId: string) =>
    apiRequest<Conversation>('/conversations/direct', {
      method: 'POST',
      body: { userId },
    }),
  getMessages: (id: string, cursor?: string) =>
    apiRequest<PaginatedResponse<Message>>(`/conversations/${id}/messages`, {
      params: { cursor },
    }),
};

export const usersApi = {
  get: (id: string) => apiRequest<User>(`/users/${id}`),
  getPosts: (id: string, cursor?: string) =>
    apiRequest<PaginatedResponse<Post>>(`/users/${id}/posts`, { params: { cursor } }),
  follow: (id: string) => apiRequest<void>(`/users/${id}/follow`, { method: 'POST' }),
  unfollow: (id: string) => apiRequest<void>(`/users/${id}/follow`, { method: 'DELETE' }),
  block: (id: string) => apiRequest<void>(`/users/${id}/block`, { method: 'POST' }),
  unblock: (id: string) => apiRequest<void>(`/users/${id}/block`, { method: 'DELETE' }),
};

export const notificationsApi = {
  list: (cursor?: string) =>
    apiRequest<PaginatedResponse<Notification>>('/notifications', { params: { cursor } }),
  markRead: (id: string) =>
    apiRequest<void>(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => apiRequest<void>('/notifications/read-all', { method: 'POST' }),
  unreadCount: () => apiRequest<{ count: number }>('/notifications/unread-count'),
};

export const uploadsApi = {
  getSignedUrl: (purpose: string, mimeType: string, fileName: string) =>
    apiRequest<SignedUploadResponse>('/uploads/signed-url', {
      method: 'POST',
      body: { purpose, mimeType, fileName },
    }),
};

export const searchApi = {
  search: (q: string, type?: string) =>
    apiRequest<SearchResults>('/search', { params: { q, type } }),
};

export const reportsApi = {
  create: (targetType: string, targetId: string, reason: string, description?: string) =>
    apiRequest<void>('/reports', {
      method: 'POST',
      body: { targetType, targetId, reason, description },
    }),
};

export const deviceTokensApi = {
  register: (token: string, platform: string) =>
    apiRequest<void>('/device-tokens', {
      method: 'POST',
      body: { token, platform },
    }),
  remove: (token: string) =>
    apiRequest<void>('/device-tokens', {
      method: 'DELETE',
      body: { token },
    }),
};

export { FeedType };
