import React, { useState } from 'react';
import { FlatList, View, TouchableOpacity, Text, StyleSheet, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { meetupsApi } from '@/api/endpoints';
import { MeetupCard, Loading, EmptyState, ErrorState } from '@/components';
import { colors, fontSize, spacing } from '@/theme/colors';

type MeetupTab = 'all' | 'nearby' | 'tonight' | 'today' | 'upcoming' | 'missing';

const TABS: { key: MeetupTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'nearby', label: 'Nearby' },
  { key: 'tonight', label: 'Tonight' },
  { key: 'today', label: 'Today' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'missing', label: 'Need Players' },
];

export default function MeetupsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<MeetupTab>('all');

  const { data, isLoading, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['meetups', tab],
      queryFn: async ({ pageParam }) => {
        switch (tab) {
          case 'nearby': {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') return meetupsApi.list(pageParam);
            const loc = await Location.getCurrentPositionAsync({});
            return meetupsApi.nearby(loc.coords.latitude, loc.coords.longitude, pageParam);
          }
          case 'tonight': return meetupsApi.tonight(pageParam);
          case 'today': return meetupsApi.today(pageParam);
          case 'upcoming': return meetupsApi.upcoming(pageParam);
          case 'missing': return meetupsApi.missingPlayers(pageParam);
          default: return meetupsApi.list(pageParam);
        }
      },
      initialPageParam: undefined as string | undefined,
      getNextPageParam: (last) => (last.hasMore ? last.nextCursor : undefined),
    });

  const joinMutation = useMutation({
    mutationFn: (id: string) => meetupsApi.join(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['meetups'] }),
  });

  const meetups = data?.pages.flatMap((p) => p.items) ?? [];

  if (isLoading) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;

  return (
    <View style={styles.container}>
      <FlatList
        horizontal
        data={TABS}
        keyExtractor={(item) => item.key}
        showsHorizontalScrollIndicator={false}
        style={styles.tabBar}
        contentContainerStyle={styles.tabContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.tab, tab === item.key && styles.tabActive]}
            onPress={() => setTab(item.key)}
          >
            <Text style={[styles.tabText, tab === item.key && styles.tabTextActive]}>{item.label}</Text>
          </TouchableOpacity>
        )}
      />

      <FlatList
        data={meetups}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => refetch()} />}
        onEndReached={() => hasNextPage && fetchNextPage()}
        ListEmptyComponent={<EmptyState title="No meetups" message="Create a kèo to find players!" />}
        renderItem={({ item }) => (
          <MeetupCard
            meetup={item}
            showJoin
            onPress={() => router.push(`/meetup/${item.id}`)}
            onJoin={() => joinMutation.mutate(item.id)}
          />
        )}
        ListFooterComponent={isFetchingNextPage ? <Loading /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  tabBar: { maxHeight: 48, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  tabContent: { paddingHorizontal: spacing.sm },
  tab: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginRight: spacing.xs, borderRadius: 16, backgroundColor: colors.background },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: fontSize.sm, color: colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: '#fff' },
});
