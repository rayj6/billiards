import React from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { marketplaceApi } from '@/api/endpoints';
import { ListingCard, Loading, EmptyState, ErrorState } from '@/components';
import { colors } from '@/theme/colors';

export default function MarketplaceScreen() {
  const router = useRouter();

  const { data, isLoading, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['marketplace'],
      queryFn: ({ pageParam }) => marketplaceApi.list(pageParam),
      initialPageParam: undefined as string | undefined,
      getNextPageParam: (last) => (last.hasMore ? last.nextCursor : undefined),
    });

  const listings = data?.pages.flatMap((p) => p.items) ?? [];

  if (isLoading) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.background }}
      data={listings}
      keyExtractor={(item) => item.id}
      refreshControl={<RefreshControl refreshing={false} onRefresh={() => refetch()} />}
      onEndReached={() => hasNextPage && fetchNextPage()}
      ListEmptyComponent={<EmptyState title="No listings" message="List your billiards gear!" />}
      renderItem={({ item }) => (
        <ListingCard listing={item} onPress={() => router.push(`/marketplace/${item.id}`)} />
      )}
      ListFooterComponent={isFetchingNextPage ? <Loading /> : null}
    />
  );
}
