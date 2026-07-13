import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Avatar } from './Avatar';
import { colors, fontSize, spacing } from '@/theme/colors';
import { usePresenceStore } from '@/stores/presenceStore';

interface UserRowProps {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  rank?: string;
  subtitle?: string;
  showOnline?: boolean;
  onPress?: () => void;
  rightElement?: React.ReactNode;
}

export function UserRow({
  userId,
  username,
  displayName,
  avatarUrl,
  rank,
  subtitle,
  showOnline,
  onPress,
  rightElement,
}: UserRowProps) {
  const isOnline = usePresenceStore((s) => s.isOnline(userId));

  const content = (
    <View style={styles.row}>
      <Avatar
        uri={avatarUrl}
        name={displayName}
        size={44}
        showOnline={showOnline}
        isOnline={isOnline}
      />
      <View style={styles.info}>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.username}>
          @{username}
          {rank ? ` · ${rank}` : ''}
        </Text>
        {subtitle ? <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      {rightElement}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  info: { flex: 1 },
  name: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text },
  username: { fontSize: fontSize.sm, color: colors.textSecondary },
  subtitle: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: 2 },
});
