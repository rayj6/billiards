import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Rank, RANK_ORDER, LIMITS } from '@ting/shared';
import { profileApi } from '@/api/endpoints';
import { useAuth } from '@/auth/AuthProvider';
import { Button, Input, TextArea } from '@/components';
import { getErrorMessage } from '@/utils/errors';
import { colors, fontSize, spacing } from '@/theme/colors';

const schema = z.object({
  displayName: z.string().min(LIMITS.DISPLAY_NAME_MIN).max(LIMITS.DISPLAY_NAME_MAX),
  bio: z.string().max(LIMITS.BIO_MAX).optional(),
  area: z.string().optional(),
  rank: z.nativeEnum(Rank),
});

type FormData = z.infer<typeof schema>;

export default function SettingsScreen() {
  const router = useRouter();
  const { user, signOut, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, setValue, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      displayName: user?.displayName ?? '',
      bio: user?.bio ?? '',
      area: user?.area ?? '',
      rank: user?.rank ?? Rank.K,
    },
  });

  const selectedRank = watch('rank');

  const onSave = async (data: FormData) => {
    setLoading(true);
    try {
      await profileApi.updateMe(data);
      await refreshUser();
      Alert.alert('Saved', 'Profile updated');
    } catch (e) {
      Alert.alert('Error', getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/login');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.section}>Profile</Text>
      <Text style={styles.info}>@{user?.username}</Text>
      <Text style={styles.info}>{user?.email}</Text>

      <Controller control={control} name="displayName"
        render={({ field: { onChange, value } }) => (
          <Input label="Display Name" value={value} onChangeText={onChange} />
        )} />
      <Controller control={control} name="bio"
        render={({ field: { onChange, value } }) => (
          <TextArea label="Bio" value={value ?? ''} onChangeText={onChange} />
        )} />
      <Controller control={control} name="area"
        render={({ field: { onChange, value } }) => (
          <Input label="Area" value={value ?? ''} onChangeText={onChange} />
        )} />

      <Text style={styles.label}>Rank</Text>
      <View style={styles.rankRow}>
        {RANK_ORDER.map((r) => (
          <Button
            key={r}
            title={r}
            onPress={() => setValue('rank', r)}
            variant={selectedRank === r ? 'primary' : 'secondary'}
            style={styles.rankBtn}
          />
        ))}
      </View>

      <Button title="Save Changes" onPress={handleSubmit(onSave)} loading={loading} />

      <View style={styles.divider} />

      <Button title="View My Profile" onPress={() => user && router.push(`/user/${user.id}`)} variant="secondary" />
      <Button title="Sign Out" onPress={handleSignOut} variant="danger" style={styles.signOut} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  section: { fontSize: fontSize.xl, fontWeight: '700', marginBottom: spacing.sm },
  info: { fontSize: fontSize.md, color: colors.textSecondary, marginBottom: spacing.xs },
  label: { fontSize: fontSize.md, fontWeight: '500', marginBottom: spacing.sm },
  rankRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.md },
  rankBtn: { minWidth: 44, paddingHorizontal: spacing.sm },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.lg },
  signOut: { marginTop: spacing.sm },
});
