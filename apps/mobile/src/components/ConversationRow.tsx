import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { Conversation } from '@ting/shared';
import { Avatar } from './Avatar';
import { colors, fontSize, spacing } from '@/theme/colors';

interface ConversationRowProps {
  conversation: Conversation;
  onPress?: () => void;
  unreadCount?: number;
}

export function ConversationRow({ conversation, onPress, unreadCount }: ConversationRowProps) {
  const title = conversation.title ?? 'Chat';
  const preview = conversation.lastMessagePreview ?? 'No messages yet';
  const time = conversation.lastMessageAt
    ? new Date(conversation.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <Avatar uri={conversation.avatarUrl} name={title} size={48} />
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          <Text style={styles.time}>{time}</Text>
        </View>
        <View style={styles.bottomRow}>
          <Text style={styles.preview} numberOfLines={1}>{preview}</Text>
          {unreadCount && unreadCount > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.type}>{conversation.type}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  content: { flex: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text, flex: 1 },
  time: { fontSize: fontSize.sm, color: colors.textSecondary },
  bottomRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  preview: { fontSize: fontSize.md, color: colors.textSecondary, flex: 1 },
  badge: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    marginLeft: spacing.sm,
  },
  badgeText: { color: '#fff', fontSize: fontSize.sm, fontWeight: '600' },
  type: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: 2, textTransform: 'capitalize' },
});
