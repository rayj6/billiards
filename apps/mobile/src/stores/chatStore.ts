import { create } from 'zustand';
import type { Message } from '@ting/shared';

export type MessageStatus = 'sending' | 'sent' | 'failed';

export interface PendingMessage extends Message {
  status: MessageStatus;
  isLocal: true;
}

interface TypingUser {
  userId: string;
  conversationId: string;
}

interface ChatState {
  activeConversationId: string | null;
  pendingMessages: PendingMessage[];
  typingUsers: TypingUser[];
  setActiveConversation: (id: string | null) => void;
  addPendingMessage: (msg: PendingMessage) => void;
  updatePendingMessage: (clientMessageId: string, updates: Partial<PendingMessage>) => void;
  removePendingMessage: (clientMessageId: string) => void;
  confirmMessage: (clientMessageId: string, serverMessage: Message) => void;
  setTyping: (conversationId: string, userId: string, isTyping: boolean) => void;
  clearConversation: (conversationId: string) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  activeConversationId: null,
  pendingMessages: [],
  typingUsers: [],

  setActiveConversation: (activeConversationId) => set({ activeConversationId }),

  addPendingMessage: (msg) =>
    set((s) => ({ pendingMessages: [...s.pendingMessages, msg] })),

  updatePendingMessage: (clientMessageId, updates) =>
    set((s) => ({
      pendingMessages: s.pendingMessages.map((m) =>
        m.clientMessageId === clientMessageId ? { ...m, ...updates } : m,
      ),
    })),

  removePendingMessage: (clientMessageId) =>
    set((s) => ({
      pendingMessages: s.pendingMessages.filter(
        (m) => m.clientMessageId !== clientMessageId,
      ),
    })),

  confirmMessage: (clientMessageId, serverMessage) =>
    set((s) => ({
      pendingMessages: s.pendingMessages.filter(
        (m) => m.clientMessageId !== clientMessageId,
      ),
    })),

  setTyping: (conversationId, userId, isTyping) =>
    set((s) => {
      const filtered = s.typingUsers.filter(
        (t) => !(t.conversationId === conversationId && t.userId === userId),
      );
      if (isTyping) {
        return { typingUsers: [...filtered, { conversationId, userId }] };
      }
      return { typingUsers: filtered };
    }),

  clearConversation: (conversationId) =>
    set((s) => ({
      pendingMessages: s.pendingMessages.filter(
        (m) => m.conversationId !== conversationId,
      ),
      typingUsers: s.typingUsers.filter((t) => t.conversationId !== conversationId),
    })),
}));
