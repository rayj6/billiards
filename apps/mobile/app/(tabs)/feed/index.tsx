import React, { useState } from 'react';
import { FlatList, View, TouchableOpacity, Text, StyleSheet, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FeedType } from '@ting/shared';
import { feedApi, postsApi } from '@/api/endpoints';
import { PostCard, Loading, EmptyState, ErrorState } from '@/components';
import { colors, fontSize, spacing } from '@/theme/colors';

const FEED_TABS = [
  { key: FeedType.FOR_YOU, label: 'For You' },
  { key: FeedType.FOLLOWING, label: 'Following' },
  { key: FeedType.NEARBY, label: 'Nearby' },
];

export default function FeedScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [feedType, setFeedType] = useState<FeedType>(FeedType.FOR_YOU);

  const { data, isLoading, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['feed', feedType],
      queryFn: ({ pageParam }) => feedApi.get(feedType, pageParam),
      initialPageParam: undefined as string | undefined,
      getNextPageParam: (last) => (last.hasMore ? last.nextCursor : undefined),
    });

  const likeMutation = useMutation({
    mutationFn: ({ postId, liked }: { postId: string; liked: boolean }) =>
      liked ? postsApi.unlike(postId) : postsApi.like(postId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['feed'] }),
  });

  const posts = data?.pages.flatMap((p) => p.items) ?? [];

  if (isLoading) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        {FEED_TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, feedType === tab.key && styles.tabActive]}
            onPress={() => setFeedType(tab.key)}
          >
            <Text style={[styles.tabText, feedType === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => refetch()} />}
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={<EmptyState title="No posts yet" message="Be the first to post!" />}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onPress={() => router.push(`/post/${item.id}`)}
            onAuthorPress={() => item.authorSnapshot && router.push(`/user/${item.authorSnapshot.id}`)}
            onLike={() => likeMutation.mutate({ postId: item.id, liked: false })}
            onComment={() => router.push(`/post/${item.id}`)}
          />
        )}
        ListFooterComponent={isFetchingNextPage ? <Loading /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  tabs: { flexDirection: 'row', backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { flex: 1, paddingVertical: spacing.sm + 4, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: colors.primary },
  tabText: { fontSize: fontSize.md, color: colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: colors.primary, fontWeight: '600' },
});
