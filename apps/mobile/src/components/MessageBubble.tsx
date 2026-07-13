import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import type { Message } from '@ting/shared';
import type { PendingMessage } from '@/stores/chatStore';
import { colors, fontSize, spacing } from '@/theme/colors';

interface MessageBubbleProps {
  message: Message | PendingMessage;
  isOwn: boolean;
  showStatus?: boolean;
}

export function MessageBubble({ message, isOwn, showStatus }: MessageBubbleProps) {
  const isDeleted = !!message.deletedForEveryoneAt;
  const status = 'status' in message ? message.status : undefined;

  return (
    <View style={[styles.wrap, isOwn ? styles.ownWrap : styles.otherWrap]}>
      <View style={[styles.bubble, isOwn ? styles.ownBubble : styles.otherBubble]}>
        {isDeleted ? (
          <Text style={[styles.text, styles.deleted]}>Message deleted</Text>
        ) : (
          <>
            {message.text ? (
              <Text style={[styles.text, isOwn ? styles.ownText : styles.otherText]}>
                {message.text}
              </Text>
            ) : null}
            {message.media?.map((m, i) => (
              <Image key={i} source={{ uri: m.url }} style={styles.media} />
            ))}
            {message.file ? (
              <Text style={[styles.text, isOwn ? styles.ownText : styles.otherText]}>
                📎 {message.file.name}
              </Text>
            ) : null}
          </>
        )}
        <View style={styles.footer}>
          <Text style={[styles.time, isOwn ? styles.ownTime : styles.otherTime]}>
            {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
          {showStatus && isOwn && status ? (
            <Text style={styles.status}>
              {status === 'sending' ? '...' : status === 'failed' ? '!' : '✓'}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginVertical: 2, paddingHorizontal: spacing.md },
  ownWrap: { alignItems: 'flex-end' },
  otherWrap: { alignItems: 'flex-start' },
  bubble: {
    maxWidth: '80%',
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  ownBubble: { backgroundColor: colors.bubbleOwn, borderBottomRightRadius: 4 },
  otherBubble: { backgroundColor: colors.bubbleOther, borderBottomLeftRadius: 4 },
  text: { fontSize: fontSize.lg },
  ownText: { color: colors.bubbleOwnText },
  otherText: { color: colors.bubbleOtherText },
  deleted: { fontStyle: 'italic', color: colors.textSecondary },
  media: { width: 200, height: 150, borderRadius: 8, marginTop: spacing.xs },
  footer: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  time: { fontSize: fontSize.sm },
  ownTime: { color: 'rgba(255,255,255,0.7)' },
  otherTime: { color: colors.textSecondary },
  status: { fontSize: fontSize.sm, color: 'rgba(255,255,255,0.7)' },
});
