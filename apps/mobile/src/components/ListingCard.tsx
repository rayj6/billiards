import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import type { MarketplaceListing } from '@ting/shared';
import { colors, fontSize, spacing } from '@/theme/colors';

interface ListingCardProps {
  listing: MarketplaceListing;
  onPress?: () => void;
}

function formatPrice(price: number, currency: string): string {
  if (currency === 'VND') {
    return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
  }
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(price);
}

export function ListingCard({ listing, onPress }: ListingCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      {listing.images[0] ? (
        <Image source={{ uri: listing.images[0] }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.noImage]}>
          <Text style={styles.noImageText}>No image</Text>
        </View>
      )}
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={2}>{listing.name}</Text>
        <Text style={styles.price}>{formatPrice(listing.price, listing.currency)}</Text>
        <Text style={styles.address} numberOfLines={1}>📍 {listing.address}</Text>
        {listing.images.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {listing.images.slice(1, 4).map((img, i) => (
              <Image key={i} source={{ uri: img }} style={styles.thumb} />
            ))}
          </ScrollView>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  image: { width: '100%', height: 160, backgroundColor: colors.border },
  noImage: { alignItems: 'center', justifyContent: 'center' },
  noImageText: { color: colors.textSecondary },
  content: { padding: spacing.md },
  name: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text },
  price: { fontSize: fontSize.xl, fontWeight: '700', color: colors.primary, marginTop: spacing.xs },
  address: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: spacing.xs },
  thumb: { width: 48, height: 48, borderRadius: 4, marginRight: spacing.xs, marginTop: spacing.sm },
});
