import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { meetupsApi } from '@/api/endpoints';
import { Button, Loading, ErrorState } from '@/components';
import { colors, fontSize, spacing } from '@/theme/colors';
import { getErrorMessage } from '@/utils/errors';
import { useAuth } from '@/auth/AuthProvider';

export default function MeetupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: meetup, isLoading, error, refetch } = useQuery({
    queryKey: ['meetup', id],
    queryFn: () => meetupsApi.get(id!),
    enabled: !!id,
  });

  const { data: members } = useQuery({
    queryKey: ['meetup-members', id],
    queryFn: () => meetupsApi.getMembers(id!),
    enabled: !!id,
  });

  const joinMutation = useMutation({
    mutationFn: () => meetupsApi.join(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetup', id] });
      Alert.alert('Success', 'Joined meetup!');
    },
    onError: (e) => Alert.alert('Error', getErrorMessage(e)),
  });

  const leaveMutation = useMutation({
    mutationFn: () => meetupsApi.leave(id!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['meetup', id] }),
    onError: (e) => Alert.alert('Error', getErrorMessage(e)),
  });

  const openChat = async () => {
    if (!meetup?.conversationId) return;
    router.push(`/conversation/${meetup.conversationId}`);
  };

  if (isLoading) return <Loading />;
  if (error || !meetup) return <ErrorState error={error} onRetry={() => refetch()} />;

  const isHost = user?.id === meetup.hostId;
  const spotsLeft = meetup.requiredPlayers - meetup.memberCount;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{meetup.title}</Text>
      <Text style={styles.status}>{meetup.status.toUpperCase()}</Text>
      {meetup.description ? <Text style={styles.description}>{meetup.description}</Text> : null}
      <Text style={styles.detail}>📅 {new Date(meetup.startTime).toLocaleString()}</Text>
      <Text style={styles.detail}>📍 {meetup.address}</Text>
      <Text style={styles.detail}>👥 {meetup.memberCount}/{meetup.requiredPlayers} players</Text>
      <Text style={styles.detail}>🎱 Rank: {meetup.minRank} – {meetup.maxRank}</Text>

      <Text style={styles.sectionTitle}>Members ({members?.length ?? 0})</Text>
      {members?.map((m) => (
        <Text key={m.userId} style={styles.member}>
          {m.user?.displayName ?? m.userId} ({m.role})
        </Text>
      ))}

      <View style={styles.actions}>
        {meetup.status === 'open' && spotsLeft > 0 && !isHost ? (
          <Button title="Join Meetup" onPress={() => joinMutation.mutate()} loading={joinMutation.isPending} />
        ) : null}
        {!isHost ? (
          <Button title="Leave Meetup" onPress={() => leaveMutation.mutate()} variant="secondary" loading={leaveMutation.isPending} />
        ) : null}
        {meetup.conversationId ? (
          <Button title="Open Chat" onPress={openChat} variant="secondary" />
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  title: { fontSize: fontSize.xxl, fontWeight: '700', color: colors.text },
  status: { fontSize: fontSize.sm, color: colors.primary, fontWeight: '600', marginTop: spacing.xs },
  description: { fontSize: fontSize.lg, color: colors.text, marginTop: spacing.md },
  detail: { fontSize: fontSize.lg, color: colors.text, marginTop: spacing.sm },
  sectionTitle: { fontSize: fontSize.xl, fontWeight: '600', marginTop: spacing.lg, marginBottom: spacing.sm },
  member: { fontSize: fontSize.md, color: colors.textSecondary, marginBottom: spacing.xs },
  actions: { marginTop: spacing.lg, gap: spacing.sm },
});
