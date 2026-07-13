import React from 'react';
import { View, Text, Image, ScrollView, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { marketplaceApi, conversationsApi } from '@/api/endpoints';
import { Button, Loading, ErrorState } from '@/components';
import { colors, fontSize, spacing } from '@/theme/colors';
import { getErrorMessage } from '@/utils/errors';
import { useAuth } from '@/auth/AuthProvider';

function formatPrice(price: number, currency: string): string {
  if (currency === 'VND') return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
  return String(price);
}

export default function MarketplaceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const { data: listing, isLoading, error, refetch } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => marketplaceApi.get(id!),
    enabled: !!id,
  });

  const chatMutation = useMutation({
    mutationFn: () => conversationsApi.createDirect(listing!.sellerId),
    onSuccess: (conv) => router.push(`/conversation/${conv.id}`),
    onError: (e) => Alert.alert('Error', getErrorMessage(e)),
  });

  const soldMutation = useMutation({
    mutationFn: () => marketplaceApi.markSold(id!),
    onSuccess: () => refetch(),
    onError: (e) => Alert.alert('Error', getErrorMessage(e)),
  });

  if (isLoading) return <Loading />;
  if (error || !listing) return <ErrorState error={error} onRetry={() => refetch()} />;

  const isSeller = user?.id === listing.sellerId;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {listing.images.map((img, i) => (
        <Image key={i} source={{ uri: img }} style={styles.image} />
      ))}
      <Text style={styles.name}>{listing.name}</Text>
      <Text style={styles.price}>{formatPrice(listing.price, listing.currency)}</Text>
      <Text style={styles.status}>Status: {listing.status}</Text>
      <Text style={styles.address}>📍 {listing.address}</Text>

      <View style={styles.actions}>
        {!isSeller ? (
          <Button title="Message Seller" onPress={() => chatMutation.mutate()} loading={chatMutation.isPending} />
        ) : null}
        {isSeller && listing.status === 'active' ? (
          <Button title="Mark as Sold" onPress={() => soldMutation.mutate()} variant="secondary" loading={soldMutation.isPending} />
        ) : null}
        <Button title="View Seller" onPress={() => router.push(`/user/${listing.sellerId}`)} variant="ghost" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md },
  image: { width: '100%', height: 240, borderRadius: 8, marginBottom: spacing.sm, backgroundColor: colors.border },
  name: { fontSize: fontSize.xxl, fontWeight: '700', color: colors.text },
  price: { fontSize: fontSize.xxl, fontWeight: '700', color: colors.primary, marginTop: spacing.sm },
  status: { fontSize: fontSize.md, color: colors.textSecondary, marginTop: spacing.xs },
  address: { fontSize: fontSize.lg, color: colors.text, marginTop: spacing.sm },
  actions: { marginTop: spacing.lg, gap: spacing.sm },
});
