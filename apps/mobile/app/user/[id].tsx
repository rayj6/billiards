import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi, conversationsApi, reportsApi } from '@/api/endpoints';
import { Avatar, Button, Loading, ErrorState, PostCard } from '@/components';
import { colors, fontSize, spacing } from '@/theme/colors';
import { getErrorMessage } from '@/utils/errors';
import { useAuth } from '@/auth/AuthProvider';

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  const { data: profile, isLoading, error, refetch } = useQuery({
    queryKey: ['user', id],
    queryFn: () => usersApi.get(id!),
    enabled: !!id,
  });

  const { data: postsData } = useQuery({
    queryKey: ['user-posts', id],
    queryFn: () => usersApi.getPosts(id!),
    enabled: !!id,
  });

  const followMutation = useMutation({
    mutationFn: () => usersApi.follow(id!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['user', id] }),
    onError: (e) => Alert.alert('Error', getErrorMessage(e)),
  });

  const unfollowMutation = useMutation({
    mutationFn: () => usersApi.unfollow(id!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['user', id] }),
    onError: (e) => Alert.alert('Error', getErrorMessage(e)),
  });

  const messageMutation = useMutation({
    mutationFn: () => conversationsApi.createDirect(id!),
    onSuccess: (conv) => router.push(`/conversation/${conv.id}`),
    onError: (e) => Alert.alert('Error', getErrorMessage(e)),
  });

  const blockMutation = useMutation({
    mutationFn: () => usersApi.block(id!),
    onSuccess: () => Alert.alert('Blocked', 'User has been blocked'),
    onError: (e) => Alert.alert('Error', getErrorMessage(e)),
  });

  const reportMutation = useMutation({
    mutationFn: () => reportsApi.create('user', id!, 'inappropriate'),
    onSuccess: () => Alert.alert('Reported', 'Thank you for your report'),
    onError: (e) => Alert.alert('Error', getErrorMessage(e)),
  });

  if (isLoading) return <Loading />;
  if (error || !profile) return <ErrorState error={error} onRetry={() => refetch()} />;

  const isSelf = currentUser?.id === profile.id;
  const posts = postsData?.items ?? [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Avatar uri={profile.avatarUrl} name={profile.displayName} size={80} />
        <Text style={styles.name}>{profile.displayName}</Text>
        <Text style={styles.username}>@{profile.username} · {profile.rank}</Text>
        {profile.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}
        {profile.area ? <Text style={styles.area}>📍 {profile.area}</Text> : null}
      </View>

      <View style={styles.stats}>
        <Text style={styles.stat}>{profile.followersCount} followers</Text>
        <Text style={styles.stat}>{profile.followingCount} following</Text>
        <Text style={styles.stat}>{profile.postsCount} posts</Text>
      </View>

      {!isSelf ? (
        <View style={styles.actions}>
          <Button title="Message" onPress={() => messageMutation.mutate()} loading={messageMutation.isPending} />
          <Button title="Follow" onPress={() => followMutation.mutate()} variant="secondary" loading={followMutation.isPending} />
          <Button title="Unfollow" onPress={() => unfollowMutation.mutate()} variant="ghost" />
          <Button title="Block" onPress={() => blockMutation.mutate()} variant="danger" />
          <Button title="Report" onPress={() => reportMutation.mutate()} variant="ghost" />
        </View>
      ) : (
        <Button title="Settings" onPress={() => router.push('/settings')} variant="secondary" />
      )}

      <Text style={styles.sectionTitle}>Posts</Text>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onPress={() => router.push(`/post/${post.id}`)} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  header: { alignItems: 'center', marginBottom: spacing.md },
  name: { fontSize: fontSize.xxl, fontWeight: '700', color: colors.text, marginTop: spacing.sm },
  username: { fontSize: fontSize.md, color: colors.textSecondary },
  bio: { fontSize: fontSize.lg, color: colors.text, marginTop: spacing.sm, textAlign: 'center' },
  area: { fontSize: fontSize.md, color: colors.textSecondary, marginTop: spacing.xs },
  stats: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: spacing.md },
  stat: { fontSize: fontSize.md, color: colors.text, fontWeight: '500' },
  actions: { gap: spacing.sm, marginBottom: spacing.lg },
  sectionTitle: { fontSize: fontSize.xl, fontWeight: '600', marginBottom: spacing.sm },
});
