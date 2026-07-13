import React from 'react';
import { FlatList, TouchableOpacity, Text, StyleSheet, RefreshControl, View } from 'react-native';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from '@/api/endpoints';
import { Loading, EmptyState, ErrorState } from '@/components';
import { colors, fontSize, spacing } from '@/theme/colors';

export default function NotificationsScreen() {
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['notifications'],
      queryFn: ({ pageParam }) => notificationsApi.list(pageParam),
      initialPageParam: undefined as string | undefined,
      getNextPageParam: (last) => (last.hasMore ? last.nextCursor : undefined),
    });

  const markAllMutation = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const notifications = data?.pages.flatMap((p) => p.items) ?? [];

  if (isLoading) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.markAll} onPress={() => markAllMutation.mutate()}>
        <Text style={styles.markAllText}>Mark all read</Text>
      </TouchableOpacity>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => refetch()} />}
        onEndReached={() => hasNextPage && fetchNextPage()}
        ListEmptyComponent={<EmptyState title="No notifications" />}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.item, !item.isRead && styles.unread]}
            onPress={() => !item.isRead && markReadMutation.mutate(item.id)}
          >
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
            <Text style={styles.time}>{new Date(item.createdAt).toLocaleString()}</Text>
          </TouchableOpacity>
        )}
        ListFooterComponent={isFetchingNextPage ? <Loading /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  markAll: { padding: spacing.md, alignItems: 'flex-end' },
  markAllText: { color: colors.primary, fontWeight: '600' },
  item: { padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.surface },
  unread: { backgroundColor: '#eff6ff' },
  title: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text },
  body: { fontSize: fontSize.md, color: colors.textSecondary, marginTop: spacing.xs },
  time: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: spacing.xs },
});
