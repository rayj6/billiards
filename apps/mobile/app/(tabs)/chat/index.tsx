import React from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { conversationsApi } from '@/api/endpoints';
import { ConversationRow, Loading, EmptyState, ErrorState } from '@/components';
import { colors } from '@/theme/colors';

export default function ChatScreen() {
  const router = useRouter();

  const { data, isLoading, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['conversations'],
      queryFn: ({ pageParam }) => conversationsApi.list(pageParam),
      initialPageParam: undefined as string | undefined,
      getNextPageParam: (last) => (last.hasMore ? last.nextCursor : undefined),
    });

  const conversations = data?.pages.flatMap((p) => p.items) ?? [];

  if (isLoading) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.background }}
      data={conversations}
      keyExtractor={(item) => item.id}
      refreshControl={<RefreshControl refreshing={false} onRefresh={() => refetch()} />}
      onEndReached={() => hasNextPage && fetchNextPage()}
      ListEmptyComponent={<EmptyState title="No conversations" message="Start chatting with other players!" />}
      renderItem={({ item }) => (
        <ConversationRow
          conversation={item}
          onPress={() => router.push(`/conversation/${item.id}`)}
        />
      )}
      ListFooterComponent={isFetchingNextPage ? <Loading /> : null}
    />
  );
}
