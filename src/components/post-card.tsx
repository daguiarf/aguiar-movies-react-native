import { Pressable, View, Text } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PosterImage } from './poster-image';
import { posterUrl } from '@/constants/tmdb';
import { colors } from '@/constants/colors';
import { useLikePost } from '@/features/forum/use-posts';
import { useAuthStore } from '@/store/auth';
import type { Post } from '@/types/forum';

type Props = {
  post: Post;
};

export function PostCard({ post }: Props) {
  const likePost = useLikePost();
  const user = useAuthStore((s) => s.user);

  const timeAgo = formatRelativeTime(post.created_at);
  const ref = post?.content_reference;

  return (
    <Pressable
      onPress={() => router.push(`/post/${post.id}`)}
      style={{
        backgroundColor: colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
      }}
    >
      <View style={{ flexDirection: 'row', padding: 14, gap: 12 }}>
        <PosterImage
          uri={posterUrl(ref?.poster_path ?? null, 'w185')}
          width={52}
          height={78}
          borderRadius={8}
        />

        <View style={{ flex: 1, gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View
              style={{
                backgroundColor:
                  ref?.media_type === 'movie'
                    ? '#1e3370'
                    : '#1a3324',
                borderRadius: 4,
                paddingHorizontal: 6,
                paddingVertical: 2,
              }}
            >
              <Text style={{ color: '#93c5fd', fontSize: 10, fontWeight: '700' }}>
                {ref?.media_type === 'movie' ? 'FILME' : 'SÉRIE'}
              </Text>
            </View>
            <Text style={{ color: colors.textSubtle, fontSize: 12 }} numberOfLines={1}>
              {ref?.title}
            </Text>
          </View>

          <Text
            style={{ color: colors.text, fontSize: 15, fontWeight: '700', lineHeight: 20 }}
            numberOfLines={2}
          >
            {post.title}
          </Text>

          <Text style={{ color: colors.textMuted, fontSize: 13, lineHeight: 18 }} numberOfLines={2}>
            {post.content}
          </Text>
        </View>
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 14,
          paddingBottom: 12,
          gap: 16,
        }}
      >
        <Text style={{ color: colors.textSubtle, fontSize: 12, flex: 1 }}>
          por{' '}
          <Text style={{ color: colors.textMuted, fontWeight: '600' }}>
            {post.user_username}
          </Text>{' '}
          · {timeAgo}
        </Text>

        <Pressable
          onPress={() => likePost.mutate(post.id)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
          hitSlop={8}
        >
          <Ionicons
            name={post.user_has_liked ? 'heart' : 'heart-outline'}
            size={16}
            color={post.user_has_liked ? colors.accent : colors.textSubtle}
          />
          <Text
            style={{
              color: post.user_has_liked ? colors.accent : colors.textSubtle,
              fontSize: 13,
              fontWeight: '600',
            }}
          >
            {post.likes_count}
          </Text>
        </Pressable>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Ionicons name="chatbubble-outline" size={16} color={colors.textSubtle} />
          <Text style={{ color: colors.textSubtle, fontSize: 13, fontWeight: '600' }}>
            {post.comments_count}
          </Text>
        </View>
      </View>
    </Pressable>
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
  if (d < 30) return `${d}d`;
  const mo = Math.floor(d / 30);
  return `${mo}mes`;
}
