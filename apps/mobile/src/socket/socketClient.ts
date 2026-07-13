import { io, Socket } from 'socket.io-client';
import type { Message, Conversation } from '@ting/shared';
import { getApiBaseUrl } from '@/api/client';
import { useChatStore } from '@/stores/chatStore';
import { usePresenceStore } from '@/stores/presenceStore';
import { useOfflineQueueStore } from '@/stores/offlineQueueStore';
import type { SendMessagePayload } from '@/api/types';

let socket: Socket | null = null;
let currentToken: string | null = null;

function getSocketUrl(): string {
  return getApiBaseUrl();
}

export function getSocket(): Socket | null {
  return socket;
}

export function connectSocket(token: string): void {
  if (socket?.connected && currentToken === token) return;

  disconnectSocket();

  currentToken = token;
  socket = io(getSocketUrl(), {
    auth: { token },
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
  });

  setupListeners(socket);
}

export function disconnectSocket(): void {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
  currentToken = null;
}

function setupListeners(s: Socket): void {
  s.on('connect', () => {
    flushOfflineQueue();
    startHeartbeat();
  });

  s.on('disconnect', () => {
    stopHeartbeat();
  });

  s.on('message:new', (message: Message) => {
    if (message.clientMessageId) {
      useChatStore.getState().confirmMessage(message.clientMessageId, message);
      useOfflineQueueStore.getState().dequeue(message.clientMessageId);
    }
  });

  s.on('message:updated', (_message: Message) => {
    // Handled by query invalidation in conversation screen
  });

  s.on('message:deleted', (_payload: { messageId: string; conversationId: string }) => {
    // Handled by query invalidation
  });

  s.on('typing:started', (payload: { conversationId: string; userId: string }) => {
    useChatStore.getState().setTyping(payload.conversationId, payload.userId, true);
  });

  s.on('typing:stopped', (payload: { conversationId: string; userId: string }) => {
    useChatStore.getState().setTyping(payload.conversationId, payload.userId, false);
  });

  s.on('presence:update', (payload: { userId: string; isOnline: boolean; lastSeenAt?: string }) => {
    usePresenceStore.getState().setPresence(payload);
  });

  s.on('conversation:updated', (_conversation: Conversation) => {
    // Handled by query invalidation
  });
}

let heartbeatInterval: ReturnType<typeof setInterval> | null = null;

function startHeartbeat(): void {
  stopHeartbeat();
  heartbeatInterval = setInterval(() => {
    socket?.emit('presence:heartbeat');
  }, 30000);
}

function stopHeartbeat(): void {
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }
}

export function joinConversation(conversationId: string): void {
  socket?.emit('conversation:join', { conversationId });
}

export function leaveConversation(conversationId: string): void {
  socket?.emit('conversation:leave', { conversationId });
}

export function sendMessage(payload: SendMessagePayload): void {
  if (!socket?.connected) {
    useOfflineQueueStore.getState().enqueue(payload);
    return;
  }
  socket.emit('message:send', payload);
}

export function editMessage(payload: {
  conversationId: string;
  messageId: string;
  text: string;
}): void {
  socket?.emit('message:edit', payload);
}

export function deleteMessage(payload: {
  conversationId: string;
  messageId: string;
  forEveryone?: boolean;
}): void {
  socket?.emit('message:delete', payload);
}

export function addReaction(payload: {
  conversationId: string;
  messageId: string;
  emoji: string;
}): void {
  socket?.emit('message:reaction:add', payload);
}

export function startTyping(conversationId: string): void {
  socket?.emit('typing:start', { conversationId });
}

export function stopTyping(conversationId: string): void {
  socket?.emit('typing:stop', { conversationId });
}

export function markMessagesRead(conversationId: string, messageId: string): void {
  socket?.emit('message:read', { conversationId, messageId });
}

async function flushOfflineQueue(): Promise<void> {
  const { queue, dequeue, incrementRetry } = useOfflineQueueStore.getState();
  for (const msg of queue) {
    if (msg.retryCount >= 5) continue;
    try {
      socket?.emit('message:send', msg);
      await incrementRetry(msg.clientMessageId);
    } catch {
      await incrementRetry(msg.clientMessageId);
    }
  }
}

export async function reconnectSocket(getToken: () => Promise<string | null>): Promise<void> {
  const token = await getToken();
  if (token) connectSocket(token);
}
