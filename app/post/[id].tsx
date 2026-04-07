import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePostDetail, useLikePostDetail } from '@/features/forum/use-post-detail';
import { useComments, useCreateComment, useDeleteComment } from '@/features/forum/use-comments';
import { useDeletePost } from '@/features/forum/use-posts';
import { useAuthStore } from '@/store/auth';
import { PosterImage } from '@/components/poster-image';
import { posterUrl } from '@/constants/tmdb';
import { colors } from '@/constants/colors';
import type { Comment } from '@/types/forum';

function CommentItem({
  comment,
  currentUsername,
  onDelete,
}: {
  comment: Comment;
  currentUsername: string;
  onDelete: (id: number) => void;
}) {
  const isOwner = comment.user_username === currentUsername;

  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 12,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: colors.textMuted, fontSize: 13, fontWeight: '700' }}>
          {comment.user_username[0].toUpperCase()}
        </Text>
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>
            {comment.user_username}
          </Text>
          <Text style={{ color: colors.textSubtle, fontSize: 12 }}>
            {formatRelativeTime(comment.created_at)}
          </Text>
        </View>
        <Text style={{ color: colors.textSecondary, fontSize: 14, lineHeight: 20 }}>
          {comment.content}
        </Text>
      </View>
      {isOwner && (
        <Pressable onPress={() => onDelete(comment.id)} hitSlop={8}>
          <Ionicons name="trash-outline" size={16} color={colors.textSubtle} />
        </Pressable>
      )}
    </View>
  );
}

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const postId = Number(id);
  const user = useAuthStore((s) => s.user);

  const { data: post, isLoading } = usePostDetail(postId);
  const likePost = useLikePostDetail(postId);
  const deletePost = useDeletePost();

  const { data: commentsData, isFetchingNextPage, hasNextPage, fetchNextPage } = useComments(postId);
  const createComment = useCreateComment(postId);
  const deleteComment = useDeleteComment(postId);

  const [commentText, setCommentText] = useState('');
  const inputRef = useRef<TextInput>(null);
  const listRef = useRef<FlatList>(null);

  const comments = commentsData?.pages.flatMap((p) => p.results) ?? [];
  const isOwner = post?.user_username === user?.username;

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => {
      listRef.current?.scrollToEnd({ animated: true });
    });
    return () => show.remove();
  }, []);

  const handleSendComment = async () => {
    const text = commentText.trim();
    if (!text) return;
    setCommentText('');
    await createComment.mutateAsync(text);
  };

  const handleDeleteComment = (commentId: number) => {
    Alert.alert('Excluir', 'Excluir este comentário?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => deleteComment.mutate(commentId),
      },
    ]);
  };

  const handleDeletePost = () => {
    Alert.alert('Excluir post', 'Tem certeza que deseja excluir este post?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await deletePost.mutateAsync(postId);
          router.back();
        },
      },
    ]);
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.textMuted }}>Post não encontrado</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <SafeAreaView>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        >
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </Pressable>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Post</Text>
          {isOwner ? (
            <Pressable onPress={handleDeletePost} hitSlop={8}>
              <Ionicons name="trash-outline" size={20} color={colors.error} />
            </Pressable>
          ) : (
            <View style={{ width: 22 }} />
          )}
        </View>
      </SafeAreaView>

      <FlatList
        ref={listRef}
        data={comments}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 20, gap: 0 }}
        keyboardShouldPersistTaps="handled"
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator color={colors.accent} style={{ padding: 16 }} />
          ) : null
        }
        ListHeaderComponent={
          <View style={{ marginBottom: 24, gap: 16 }}>
            {/* Content reference */}
            {post.content_reference && (
            <Pressable
              onPress={() => {
                const ref = post.content_reference;
                if (ref?.media_type === 'movie') router.push(`/movie/${ref.tmdb_id}`);
                else if (ref?.tmdb_id) router.push(`/tv/${ref.tmdb_id}`);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                backgroundColor: colors.surface,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 12,
              }}
            >
              <PosterImage
                uri={posterUrl(post.content_reference?.poster_path ?? null, 'w185')}
                width={44}
                height={66}
                borderRadius={6}
              />
              <View style={{ flex: 1 }}>
                <View
                  style={{
                    backgroundColor:
                      post.content_reference?.media_type === 'movie' ? '#1e3370' : '#1a3324',
                    borderRadius: 4,
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    alignSelf: 'flex-start',
                    marginBottom: 4,
                  }}
                >
                  <Text
                    style={{
                      color: post.content_reference?.media_type === 'movie' ? '#93c5fd' : '#6ee7b7',
                      fontSize: 10,
                      fontWeight: '700',
                    }}
                  >
                    {post.content_reference?.media_type === 'movie' ? 'FILME' : 'SÉRIE'}
                  </Text>
                </View>
                <Text style={{ color: colors.textSecondary, fontSize: 14, fontWeight: '600' }} numberOfLines={2}>
                  {post.content_reference?.title}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </Pressable>
            )}

            {/* Post content */}
            <View style={{ gap: 10 }}>
              <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800', lineHeight: 26 }}>
                {post.title}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '700' }}>
                    {post.user_username[0].toUpperCase()}
                  </Text>
                </View>
                <Text style={{ color: colors.textMuted, fontSize: 13 }}>
                  {post.user_username} · {formatRelativeTime(post.created_at)}
                </Text>
              </View>
              <Text style={{ color: colors.textSecondary, fontSize: 15, lineHeight: 24 }}>
                {post.content}
              </Text>
            </View>

            {/* Like + Comments count */}
            <View
              style={{
                flexDirection: 'row',
                gap: 20,
                paddingVertical: 14,
                borderTopWidth: 1,
                borderBottomWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Pressable
                onPress={() => likePost.mutate()}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
              >
                <Ionicons
                  name={post.user_has_liked ? 'heart' : 'heart-outline'}
                  size={22}
                  color={post.user_has_liked ? colors.accent : colors.textMuted}
                />
                <Text
                  style={{
                    color: post.user_has_liked ? colors.accent : colors.textMuted,
                    fontSize: 15,
                    fontWeight: '700',
                  }}
                >
                  {post.likes_count} curtidas
                </Text>
              </Pressable>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="chatbubble-outline" size={22} color={colors.textMuted} />
                <Text style={{ color: colors.textMuted, fontSize: 15, fontWeight: '700' }}>
                  {post.comments_count} comentários
                </Text>
              </View>
            </View>

            <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>
              Comentários
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <CommentItem
            comment={item}
            currentUsername={user?.username ?? ''}
            onDelete={handleDeleteComment}
          />
        )}
      />

      {/* Comment input */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          backgroundColor: colors.surface,
        }}
      >
        <TextInput
          ref={inputRef}
          value={commentText}
          onChangeText={setCommentText}
          placeholder="Escreva um comentário..."
          placeholderTextColor={colors.textSubtle}
          style={{
            flex: 1,
            height: 44,
            borderRadius: 22,
            backgroundColor: colors.surface2,
            borderWidth: 1,
            borderColor: colors.border,
            paddingHorizontal: 16,
            color: colors.text,
            fontSize: 14,
          }}
          returnKeyType="send"
          onSubmitEditing={handleSendComment}
          blurOnSubmit={false}
        />
        <Pressable
          onPress={handleSendComment}
          disabled={!commentText.trim() || createComment.isPending}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor:
              !commentText.trim() || createComment.isPending
                ? colors.surface2
                : colors.accent,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {createComment.isPending ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Ionicons
              name="send"
              size={18}
              color={!commentText.trim() ? colors.textSubtle : '#fff'}
            />
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function formatRelativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return 'agora';
  if (min < 60) return `${min}min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  return `${d}d`;
}
