import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import * as Location from 'expo-location';
import { Rank, RANK_ORDER, LIMITS, validateUsername } from '@ting/shared';
import { profileApi } from '@/api/endpoints';
import { useAuth } from '@/auth/AuthProvider';
import { Button, Input } from '@/components';
import { getErrorMessage } from '@/utils/errors';
import { colors, fontSize, spacing } from '@/theme/colors';
import { connectSocket } from '@/socket/socketClient';

const schema = z.object({
  username: z.string().min(LIMITS.USERNAME_MIN).max(LIMITS.USERNAME_MAX),
  displayName: z.string().min(LIMITS.DISPLAY_NAME_MIN).max(LIMITS.DISPLAY_NAME_MAX),
  area: z.string().min(1, 'Area is required'),
  rank: z.nativeEnum(Rank),
});

type FormData = z.infer<typeof schema>;

export default function OnboardingScreen() {
  const router = useRouter();
  const { refreshUser, getIdToken } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { username: '', displayName: '', area: '', rank: Rank.K },
  });

  const selectedRank = watch('rank');

  const detectLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const loc = await Location.getCurrentPositionAsync({});
    const [geo] = await Location.reverseGeocodeAsync({
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    });
    if (geo?.city || geo?.region) {
      setValue('area', [geo.city, geo.region].filter(Boolean).join(', '));
    }
  };

  const onSubmit = async (data: FormData) => {
    const usernameCheck = validateUsername(data.username);
    if (!usernameCheck.valid) {
      setError(usernameCheck.message ?? 'Invalid username');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      let latitude: number | undefined;
      let longitude: number | undefined;
      try {
        const loc = await Location.getLastKnownPositionAsync();
        if (loc) {
          latitude = loc.coords.latitude;
          longitude = loc.coords.longitude;
        }
      } catch { /* optional */ }

      await profileApi.onboarding({
        username: usernameCheck.normalized!,
        displayName: data.displayName.trim(),
        area: data.area.trim(),
        rank: data.rank,
        latitude,
        longitude,
      });

      await refreshUser();
      const token = await getIdToken();
      if (token) connectSocket(token);
      router.replace('/(tabs)/feed');
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Complete Your Profile</Text>
      <Text style={styles.subtitle}>Tell us about yourself to get started</Text>

      <Controller control={control} name="username"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input label="Username" value={value} onChangeText={onChange} onBlur={onBlur}
            autoCapitalize="none" error={errors.username?.message} />
        )} />
      <Controller control={control} name="displayName"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input label="Display Name" value={value} onChangeText={onChange} onBlur={onBlur}
            error={errors.displayName?.message} />
        )} />
      <Controller control={control} name="area"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input label="Area" value={value} onChangeText={onChange} onBlur={onBlur}
            placeholder="e.g. Ho Chi Minh City" error={errors.area?.message} />
        )} />

      <Button title="Detect location" onPress={detectLocation} variant="ghost" />

      <Text style={styles.label}>Rank</Text>
      <View style={styles.rankGrid}>
        {RANK_ORDER.map((rank) => (
          <TouchableOpacity
            key={rank}
            style={[styles.rankBtn, selectedRank === rank && styles.rankBtnActive]}
            onPress={() => setValue('rank', rank)}
          >
            <Text style={[styles.rankText, selectedRank === rank && styles.rankTextActive]}>{rank}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {errors.rank ? <Text style={styles.error}>{errors.rank.message}</Text> : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button title="Continue" onPress={handleSubmit(onSubmit)} loading={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  title: { fontSize: fontSize.xxl, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: fontSize.md, color: colors.textSecondary, marginBottom: spacing.lg },
  label: { fontSize: fontSize.md, fontWeight: '500', color: colors.text, marginBottom: spacing.sm },
  rankGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  rankBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  rankBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  rankText: { fontSize: fontSize.lg, color: colors.text, fontWeight: '600' },
  rankTextActive: { color: '#fff' },
  error: { color: colors.error, marginBottom: spacing.md },
});
