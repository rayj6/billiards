import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { Meetup } from '@ting/shared';
import { colors, fontSize, spacing } from '@/theme/colors';

interface MeetupCardProps {
  meetup: Meetup;
  onPress?: () => void;
  onJoin?: () => void;
  showJoin?: boolean;
}

export function MeetupCard({ meetup, onPress, onJoin, showJoin }: MeetupCardProps) {
  const startDate = new Date(meetup.startTime);
  const spotsLeft = meetup.requiredPlayers - meetup.memberCount;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <Text style={styles.title}>{meetup.title}</Text>
        <View style={[styles.badge, statusStyles[meetup.status] ?? statusStyles.open]}>
          <Text style={styles.badgeText}>{meetup.status.toUpperCase()}</Text>
        </View>
      </View>

      {meetup.description ? (
        <Text style={styles.description} numberOfLines={2}>{meetup.description}</Text>
      ) : null}

      <Text style={styles.detail}>📅 {startDate.toLocaleString()}</Text>
      <Text style={styles.detail}>📍 {meetup.address}</Text>
      <Text style={styles.detail}>
        👥 {meetup.memberCount}/{meetup.requiredPlayers} players
        {spotsLeft > 0 ? ` (${spotsLeft} spots left)` : ''}
      </Text>
      <Text style={styles.detail}>🎱 Rank: {meetup.minRank} – {meetup.maxRank}</Text>

      {showJoin && meetup.status === 'open' && spotsLeft > 0 ? (
        <TouchableOpacity style={styles.joinBtn} onPress={onJoin}>
          <Text style={styles.joinText}>Join</Text>
        </TouchableOpacity>
      ) : null}
    </TouchableOpacity>
  );
}

const statusStyles = StyleSheet.create({
  open: { backgroundColor: '#dcfce7' },
  full: { backgroundColor: '#fef3c7' },
  cancelled: { backgroundColor: '#fee2e2' },
  completed: { backgroundColor: colors.border },
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.sm },
  title: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text, flex: 1 },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: 4 },
  badgeText: { fontSize: fontSize.sm, fontWeight: '600', color: colors.text },
  description: { fontSize: fontSize.md, color: colors.textSecondary, marginBottom: spacing.sm },
  detail: { fontSize: fontSize.md, color: colors.text, marginBottom: 4 },
  joinBtn: {
    marginTop: spacing.sm,
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm,
    borderRadius: 6,
    alignItems: 'center',
  },
  joinText: { color: '#fff', fontWeight: '600', fontSize: fontSize.lg },
});
