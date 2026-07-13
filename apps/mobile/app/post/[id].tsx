import React, { useState } from 'react';
import { View, FlatList, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { postsApi } from '@/api/endpoints';
import { PostCard, Input, Button, Loading, ErrorState } from '@/components';
import { colors, spacing } from '@/theme/colors';
import { getErrorMessage } from '@/utils/errors';

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState('');

  const { data: post, isLoading, error, refetch } = useQuery({
    queryKey: ['post', id],
    queryFn: () => postsApi.get(id!),
    enabled: !!id,
  });

  const { data: commentsData } = useQuery({
    queryKey: ['post-comments', id],
    queryFn: () => postsApi.getComments(id!),
    enabled: !!id,
  });

  const likeMutation = useMutation({
    mutationFn: () => postsApi.like(id!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['post', id] }),
  });

  const commentMutation = useMutation({
    mutationFn: (text: string) => postsApi.addComment(id!, text),
    onSuccess: () => {
      setComment('');
      queryClient.invalidateQueries({ queryKey: ['post-comments', id] });
      queryClient.invalidateQueries({ queryKey: ['post', id] });
    },
    onError: (e) => Alert.alert('Error', getErrorMessage(e)),
  });

  if (isLoading) return <Loading />;
  if (error || !post) return <ErrorState error={error} onRetry={() => refetch()} />;

  const comments = commentsData?.items ?? [];

  return (
    <View style={styles.container}>
      <PostCard
        post={post}
        onLike={() => likeMutation.mutate()}
        onAuthorPress={() => post.authorSnapshot && router.push(`/user/${post.authorSnapshot.id}`)}
      />
      <View style={styles.commentInput}>
        <Input
          placeholder="Add a comment..."
          value={comment}
          onChangeText={setComment}
          style={styles.input}
        />
        <Button
          title="Post"
          onPress={() => comment && commentMutation.mutate(comment)}
          loading={commentMutation.isPending}
        />
      </View>
      <FlatList
        data={comments}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.comment}>
            <Button
              title={`@${item.authorSnapshot?.username ?? 'user'}: ${item.text}`}
              onPress={() => {}}
              variant="ghost"
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  commentInput: { padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
  input: { marginBottom: spacing.sm },
  comment: { paddingHorizontal: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
});
