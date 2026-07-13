import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import type { Post } from '@ting/shared';
import { Avatar } from './Avatar';
import { colors, fontSize, spacing } from '@/theme/colors';

interface PostCardProps {
  post: Post;
  onPress?: () => void;
  onLike?: () => void;
  onComment?: () => void;
  onAuthorPress?: () => void;
  isLiked?: boolean;
}

export function PostCard({
  post,
  onPress,
  onLike,
  onComment,
  onAuthorPress,
  isLiked,
}: PostCardProps) {
  const author = post.authorSnapshot;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <TouchableOpacity style={styles.header} onPress={onAuthorPress}>
        <Avatar uri={author?.avatarUrl} name={author?.displayName ?? 'User'} size={36} />
        <View style={styles.headerText}>
          <Text style={styles.authorName}>{author?.displayName ?? 'Unknown'}</Text>
          <Text style={styles.meta}>
            @{author?.username ?? 'unknown'}
            {author?.rank ? ` · ${author.rank}` : ''}
          </Text>
        </View>
      </TouchableOpacity>

      {post.text ? <Text style={styles.text}>{post.text}</Text> : null}

      {post.media && post.media.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {post.media.map((m, i) => (
            <Image key={i} source={{ uri: m.url }} style={styles.media} />
          ))}
        </ScrollView>
      ) : null}

      <View style={styles.actions}>
        <TouchableOpacity onPress={onLike} style={styles.actionBtn}>
          <Text style={[styles.actionText, isLiked && styles.liked]}>
            {isLiked ? '♥' : '♡'} {post.likeCount}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onComment} style={styles.actionBtn}>
          <Text style={styles.actionText}>💬 {post.commentCount}</Text>
        </TouchableOpacity>
        <Text style={styles.actionText}>↗ {post.shareCount}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    padding: spacing.md,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  headerText: { flex: 1 },
  authorName: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text },
  meta: { fontSize: fontSize.sm, color: colors.textSecondary },
  text: { fontSize: fontSize.lg, color: colors.text, marginBottom: spacing.sm },
  media: { width: 200, height: 150, borderRadius: 8, marginRight: spacing.sm, backgroundColor: colors.border },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  actionBtn: { paddingVertical: spacing.xs },
  actionText: { fontSize: fontSize.md, color: colors.textSecondary },
  liked: { color: colors.error },
});
