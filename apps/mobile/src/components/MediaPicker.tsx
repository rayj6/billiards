import React, { useState } from 'react';
import { View, Image, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Button } from './Button';
import { colors, fontSize, spacing } from '@/theme/colors';
import { LIMITS } from '@ting/shared';

export interface PickedMedia {
  uri: string;
  type: 'image' | 'video' | 'file';
  mimeType: string;
  fileName: string;
  width?: number;
  height?: number;
}

interface MediaPickerProps {
  media: PickedMedia[];
  onChange: (media: PickedMedia[]) => void;
  maxCount?: number;
  allowVideo?: boolean;
  allowDocument?: boolean;
}

export function MediaPicker({
  media,
  onChange,
  maxCount = LIMITS.MAX_IMAGES_PER_POST,
  allowVideo = false,
  allowDocument = false,
}: MediaPickerProps) {
  const [picking, setPicking] = useState(false);

  const pickImages = async () => {
    if (media.length >= maxCount) {
      Alert.alert('Limit reached', `Maximum ${maxCount} files allowed`);
      return;
    }

    setPicking(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: allowVideo
          ? ['images', 'videos']
          : ['images'],
        allowsMultipleSelection: true,
        quality: 0.8,
        selectionLimit: maxCount - media.length,
      });

      if (!result.canceled) {
        const picked: PickedMedia[] = result.assets.map((asset) => ({
          uri: asset.uri,
          type: asset.type === 'video' ? 'video' : 'image',
          mimeType: asset.mimeType ?? (asset.type === 'video' ? 'video/mp4' : 'image/jpeg'),
          fileName: asset.fileName ?? `media_${Date.now()}`,
          width: asset.width,
          height: asset.height,
        }));
        onChange([...media, ...picked].slice(0, maxCount));
      }
    } finally {
      setPicking(false);
    }
  };

  const pickDocument = async () => {
    setPicking(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: '*/*' });
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        onChange([
          ...media,
          {
            uri: asset.uri,
            type: 'file',
            mimeType: asset.mimeType ?? 'application/octet-stream',
            fileName: asset.name,
          },
        ]);
      }
    } finally {
      setPicking(false);
    }
  };

  const remove = (index: number) => {
    onChange(media.filter((_, i) => i !== index));
  };

  return (
    <View style={styles.container}>
      <View style={styles.buttons}>
        <Button
          title="Pick images"
          onPress={pickImages}
          variant="secondary"
          loading={picking}
          style={styles.button}
        />
        {allowDocument ? (
          <Button
            title="Pick file"
            onPress={pickDocument}
            variant="secondary"
            disabled={picking}
            style={styles.button}
          />
        ) : null}
      </View>
      {media.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.preview}>
          {media.map((item, index) => (
            <View key={`${item.uri}-${index}`} style={styles.thumbWrap}>
              {item.type === 'image' ? (
                <Image source={{ uri: item.uri }} style={styles.thumb} />
              ) : (
                <View style={[styles.thumb, styles.fileThumb]}>
                  <Text style={styles.fileName} numberOfLines={2}>
                    {item.fileName}
                  </Text>
                </View>
              )}
              <Button title="X" onPress={() => remove(index)} variant="ghost" style={styles.remove} />
            </View>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  buttons: { flexDirection: 'row', gap: spacing.sm },
  button: { flex: 1 },
  preview: { marginTop: spacing.sm },
  thumbWrap: { marginRight: spacing.sm, position: 'relative' },
  thumb: { width: 80, height: 80, borderRadius: 8, backgroundColor: colors.border },
  fileThumb: { alignItems: 'center', justifyContent: 'center', padding: spacing.xs },
  fileName: { fontSize: fontSize.sm, color: colors.textSecondary, textAlign: 'center' },
  remove: { position: 'absolute', top: -8, right: -8, minHeight: 28, paddingVertical: 0 },
});
