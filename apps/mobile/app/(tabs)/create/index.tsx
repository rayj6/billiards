import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import * as Location from 'expo-location';
import { Rank, RANK_ORDER, LIMITS } from '@ting/shared';
import { postsApi, meetupsApi, marketplaceApi } from '@/api/endpoints';
import { Button, Input, TextArea, MediaPicker } from '@/components';
import type { PickedMedia } from '@/components';
import { useUploadMedia } from '@/hooks/useUploadMedia';
import { getErrorMessage } from '@/utils/errors';
import { colors, fontSize, spacing } from '@/theme/colors';

type CreateTab = 'post' | 'meetup' | 'listing';

const postSchema = z.object({
  text: z.string().max(LIMITS.POST_TEXT_MAX).optional(),
});

const meetupSchema = z.object({
  title: z.string().min(LIMITS.MEETUP_TITLE_MIN).max(LIMITS.MEETUP_TITLE_MAX),
  description: z.string().max(LIMITS.MEETUP_DESCRIPTION_MAX).optional(),
  address: z.string().min(1),
  requiredPlayers: z.coerce.number().min(2).max(20),
  minRank: z.nativeEnum(Rank),
  maxRank: z.nativeEnum(Rank),
  startTime: z.string().min(1),
});

const listingSchema = z.object({
  name: z.string().min(LIMITS.MARKETPLACE_NAME_MIN).max(LIMITS.MARKETPLACE_NAME_MAX),
  price: z.coerce.number().positive(),
  address: z.string().min(1),
});

export default function CreateScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<CreateTab>('post');
  const [media, setMedia] = useState<PickedMedia[]>([]);
  const [loading, setLoading] = useState(false);
  const uploadMedia = useUploadMedia();

  const postForm = useForm({ resolver: zodResolver(postSchema), defaultValues: { text: '' } });
  const meetupForm = useForm({
    resolver: zodResolver(meetupSchema),
    defaultValues: {
      title: '', description: '', address: '', requiredPlayers: 4,
      minRank: Rank.K, maxRank: Rank.CN,
      startTime: new Date(Date.now() + 3600000).toISOString(),
    },
  });
  const listingForm = useForm({
    resolver: zodResolver(listingSchema),
    defaultValues: { name: '', price: 0, address: '' },
  });

  const createPost = async (data: z.infer<typeof postSchema>) => {
    setLoading(true);
    try {
      let uploadedMedia;
      if (media.length > 0) {
        uploadedMedia = await uploadMedia.mutateAsync({ media, purpose: 'post' });
      }
      const post = await postsApi.create({ text: data.text, media: uploadedMedia });
      setMedia([]);
      postForm.reset();
      Alert.alert('Success', 'Post created');
      router.push(`/post/${post.id}`);
    } catch (e) {
      Alert.alert('Error', getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const createMeetup = async (data: z.infer<typeof meetupSchema>) => {
    setLoading(true);
    try {
      let latitude: number | undefined;
      let longitude: number | undefined;
      try {
        const loc = await Location.getCurrentPositionAsync({});
        latitude = loc.coords.latitude;
        longitude = loc.coords.longitude;
      } catch { /* optional */ }

      const meetup = await meetupsApi.create({ ...data, latitude, longitude });
      meetupForm.reset();
      Alert.alert('Success', 'Meetup created');
      router.push(`/meetup/${meetup.id}`);
    } catch (e) {
      Alert.alert('Error', getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const createListing = async (data: z.infer<typeof listingSchema>) => {
    setLoading(true);
    try {
      let images: string[] = [];
      if (media.length > 0) {
        const uploaded = await uploadMedia.mutateAsync({ media, purpose: 'marketplace' });
        images = uploaded.map((m) => m.url);
      }
      const listing = await marketplaceApi.create({ ...data, images, currency: 'VND' });
      setMedia([]);
      listingForm.reset();
      Alert.alert('Success', 'Listing created');
      router.push(`/marketplace/${listing.id}`);
    } catch (e) {
      Alert.alert('Error', getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.tabs}>
        {(['post', 'meetup', 'listing'] as CreateTab[]).map((t) => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => { setTab(t); setMedia([]); }}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'post' ? 'Post' : t === 'meetup' ? 'Kèo' : 'Listing'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'post' && (
        <>
          <Controller control={postForm.control} name="text"
            render={({ field: { onChange, value } }) => (
              <TextArea label="What's on your mind?" value={value} onChangeText={onChange} />
            )} />
          <MediaPicker media={media} onChange={setMedia} />
          <Button title="Create Post" onPress={postForm.handleSubmit(createPost)} loading={loading} />
        </>
      )}

      {tab === 'meetup' && (
        <>
          <Controller control={meetupForm.control} name="title"
            render={({ field: { onChange, value } }) => <Input label="Title" value={value} onChangeText={onChange} />} />
          <Controller control={meetupForm.control} name="description"
            render={({ field: { onChange, value } }) => <TextArea label="Description" value={value ?? ''} onChangeText={onChange} />} />
          <Controller control={meetupForm.control} name="address"
            render={({ field: { onChange, value } }) => <Input label="Address" value={value} onChangeText={onChange} />} />
          <Controller control={meetupForm.control} name="requiredPlayers"
            render={({ field: { onChange, value } }) => (
              <Input label="Required Players" value={String(value)} onChangeText={onChange} keyboardType="number-pad" />
            )} />
          <Controller control={meetupForm.control} name="startTime"
            render={({ field: { onChange, value } }) => (
              <Input label="Start Time (ISO)" value={value} onChangeText={onChange} />
            )} />
          <Text style={styles.label}>Min Rank</Text>
          <View style={styles.rankRow}>
            {RANK_ORDER.map((r) => (
              <TouchableOpacity key={r} style={styles.rankChip} onPress={() => meetupForm.setValue('minRank', r)}>
                <Text>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.label}>Max Rank</Text>
          <View style={styles.rankRow}>
            {RANK_ORDER.map((r) => (
              <TouchableOpacity key={r} style={styles.rankChip} onPress={() => meetupForm.setValue('maxRank', r)}>
                <Text>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Button title="Create Meetup" onPress={meetupForm.handleSubmit(createMeetup)} loading={loading} />
        </>
      )}

      {tab === 'listing' && (
        <>
          <Controller control={listingForm.control} name="name"
            render={({ field: { onChange, value } }) => <Input label="Item Name" value={value} onChangeText={onChange} />} />
          <Controller control={listingForm.control} name="price"
            render={({ field: { onChange, value } }) => (
              <Input label="Price (VND)" value={String(value || '')} onChangeText={onChange} keyboardType="number-pad" />
            )} />
          <Controller control={listingForm.control} name="address"
            render={({ field: { onChange, value } }) => <Input label="Address" value={value} onChangeText={onChange} />} />
          <MediaPicker media={media} onChange={setMedia} maxCount={10} />
          <Button title="Create Listing" onPress={listingForm.handleSubmit(createListing)} loading={loading} />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md },
  tabs: { flexDirection: 'row', marginBottom: spacing.md, gap: spacing.sm },
  tab: { flex: 1, padding: spacing.sm, borderRadius: 8, backgroundColor: colors.surface, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { fontWeight: '600', color: colors.text },
  tabTextActive: { color: '#fff' },
  label: { fontSize: fontSize.md, fontWeight: '500', marginBottom: spacing.sm },
  rankRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.md },
  rankChip: { padding: spacing.sm, backgroundColor: colors.surface, borderRadius: 4, borderWidth: 1, borderColor: colors.border },
});
