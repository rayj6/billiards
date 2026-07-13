import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Text,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import { conversationsApi } from '@/api/endpoints';
import { MessageBubble, Loading, ErrorState } from '@/components';
import {
  joinConversation,
  leaveConversation,
  sendMessage,
  startTyping,
  stopTyping,
  markMessagesRead,
} from '@/socket/socketClient';
import { useChatStore } from '@/stores/chatStore';
import { useAuth } from '@/auth/AuthProvider';
import { colors, spacing, fontSize } from '@/theme/colors';
import { MessageType, type Message } from '@ting/shared';

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pendingMessages = useChatStore((s) =>
    s.pendingMessages.filter((m) => m.conversationId === id),
  );
  const typingUsers = useChatStore((s) =>
    s.typingUsers.filter((t) => t.conversationId === id && t.userId !== user?.id),
  );
  const setActiveConversation = useChatStore((s) => s.setActiveConversation);
  const addPendingMessage = useChatStore((s) => s.addPendingMessage);
  const updatePendingMessage = useChatStore((s) => s.updatePendingMessage);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['messages', id],
    queryFn: () => conversationsApi.getMessages(id!),
    enabled: !!id,
  });

  useEffect(() => {
    if (!id) return;
    setActiveConversation(id);
    joinConversation(id);
    return () => {
      leaveConversation(id);
      setActiveConversation(null);
    };
  }, [id, setActiveConversation]);

  const messages = data?.items ?? [];
  const allMessages: Array<Message | (typeof pendingMessages)[0]> = [
    ...messages,
    ...pendingMessages,
  ].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const handleSend = useCallback(async () => {
    if (!text.trim() || !id || !user) return;

    const clientMessageId = Crypto.randomUUID();
    const now = new Date().toISOString();

    addPendingMessage({
      id: clientMessageId,
      conversationId: id,
      senderId: user.id,
      clientMessageId,
      type: MessageType.TEXT,
      text: text.trim(),
      createdAt: now,
      status: 'sending',
      isLocal: true,
    });

    setText('');
    stopTyping(id);

    sendMessage({
      conversationId: id,
      clientMessageId,
      type: MessageType.TEXT,
      text: text.trim(),
    });

    setTimeout(() => {
      queryClient.invalidateQueries({ queryKey: ['messages', id] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    }, 500);
  }, [text, id, user, addPendingMessage, queryClient]);

  const handleTextChange = (value: string) => {
    setText(value);
    if (!id) return;
    startTyping(id);
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => stopTyping(id), 2000);
  };

  useEffect(() => {
    if (messages.length > 0 && id) {
      const last = messages[messages.length - 1];
      markMessagesRead(id, last.id);
    }
  }, [messages, id]);

  if (isLoading) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      {typingUsers.length > 0 ? (
        <Text style={styles.typing}>typing...</Text>
      ) : null}

      <FlatList
        data={allMessages}
        keyExtractor={(item) => item.clientMessageId ?? item.id}
        renderItem={({ item }) => (
          <MessageBubble
            message={item}
            isOwn={item.senderId === user?.id}
            showStatus={'status' in item}
          />
        )}
        contentContainerStyle={styles.messageList}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={handleTextChange}
          placeholder="Type a message..."
          placeholderTextColor={colors.textSecondary}
          multiline
        />
        <Text style={styles.sendBtn} onPress={handleSend}>Send</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  messageList: { paddingVertical: spacing.sm },
  typing: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, color: colors.textSecondary, fontSize: fontSize.sm },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    maxHeight: 100,
    fontSize: fontSize.lg,
    color: colors.text,
  },
  sendBtn: { color: colors.primary, fontWeight: '600', fontSize: fontSize.lg, padding: spacing.sm },
});
