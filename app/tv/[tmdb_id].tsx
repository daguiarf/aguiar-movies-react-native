import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTvDetail } from '@/features/tmdb/use-tv-detail';
import { useReviewForContent } from '@/features/reviews/use-reviews';
import { ContentActionBar } from '@/components/content-action-bar';
import { ReviewForm } from '@/components/review-form';
import { PosterImage } from '@/components/poster-image';
import { StarRating } from '@/components/star-rating';
import { usePosts } from '@/features/forum/use-posts';
import { PostCard } from '@/components/post-card';
import { LinearGradient } from 'expo-linear-gradient';
import { backdropUrl, posterUrl, profileUrl } from '@/constants/tmdb';
import { colors } from '@/constants/colors';

export default function TvDetailScreen() {
  const { tmdb_id } = useLocalSearchParams<{ tmdb_id: string }>();
  const { data: show, isLoading } = useTvDetail(tmdb_id);
  const { review } = useReviewForContent(Number(tmdb_id));
  const { data: postsData } = usePosts({ tmdb_id: Number(tmdb_id), media_type: 'tv' });
  const [reviewVisible, setReviewVisible] = useState(false);

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  if (!show) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.textMuted }}>Série não encontrada</Text>
      </View>
    );
  }

  const contentData = {
    tmdb_id: show.id,
    media_type: 'tv' as const,
    title: show.name,
    poster_path: show.poster_path ?? '',
  };

  const posts = postsData?.pages.flatMap((p) => p.results) ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Backdrop */}
        <View style={{ position: 'relative', height: 260 }}>
          {show.backdrop_path ? (
            <Image
              source={{ uri: backdropUrl(show.backdrop_path) ?? '' }}
              style={{ width: '100%', height: 260 }}
              contentFit="cover"
            />
          ) : (
            <View style={{ width: '100%', height: 260, backgroundColor: colors.surface }} />
          )}
          <LinearGradient
            colors={['transparent', `${colors.bg}cc`, colors.bg]}
            locations={[0, 0.6, 1]}
            style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 180 }}
          />
          <SafeAreaView style={{ position: 'absolute', top: 0, left: 0 }}>
            <Pressable
              onPress={() => router.back()}
              style={{
                margin: 16,
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: 'rgba(0,0,0,0.6)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </Pressable>
          </SafeAreaView>
        </View>

        {/* Poster + Title */}
        <View style={{ flexDirection: 'row', paddingHorizontal: 20, gap: 16, marginTop: -60 }}>
          <PosterImage uri={posterUrl(show.poster_path)} width={100} height={150} borderRadius={12} />
          <View style={{ flex: 1, paddingTop: 68, gap: 6 }}>
            <Text style={{ color: colors.text, fontSize: 19, fontWeight: '800', lineHeight: 24 }}>
              {show.name}
            </Text>
            {show.tagline ? (
              <Text style={{ color: colors.textSubtle, fontSize: 13, fontStyle: 'italic' }}>
                "{show.tagline}"
              </Text>
            ) : null}
          </View>
        </View>

        {/* Meta row */}
        <View style={{ flexDirection: 'row', gap: 20, paddingHorizontal: 20, paddingVertical: 16, flexWrap: 'wrap' }}>
          {show.vote_average > 0 && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="star" size={14} color={colors.star} />
              <Text style={{ color: colors.text, fontSize: 14, fontWeight: '700' }}>
                {show.vote_average.toFixed(1)}
              </Text>
              <Text style={{ color: colors.textSubtle, fontSize: 13 }}>
                ({show.vote_count.toLocaleString()})
              </Text>
            </View>
          )}
          {show.first_air_date ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="calendar-outline" size={14} color={colors.textSubtle} />
              <Text style={{ color: colors.textMuted, fontSize: 14 }}>{show.first_air_date.slice(0, 4)}</Text>
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="tv-outline" size={14} color={colors.textSubtle} />
            <Text style={{ color: colors.textMuted, fontSize: 14 }}>
              {show.number_of_seasons}T · {show.number_of_episodes}ep
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <View
              style={{
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 6,
                backgroundColor: show.status === 'Ended' || show.status === 'Canceled'
                  ? '#2a0f0f'
                  : '#1a3324',
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: show.status === 'Ended' || show.status === 'Canceled'
                    ? colors.accentLight
                    : colors.success,
                }}
              >
                {show.status}
              </Text>
            </View>
          </View>
        </View>

        {/* Genres */}
        {show.genres?.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingBottom: 16 }}
          >
            {show.genres.map((g) => (
              <View
                key={g.id}
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: colors.border,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                }}
              >
                <Text style={{ color: colors.textSecondary, fontSize: 13, fontWeight: '600' }}>{g.name}</Text>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Actions */}
        <ContentActionBar
          contentData={contentData}
          onReviewPress={() => setReviewVisible(true)}
          hasReview={!!review}
        />

        {/* Overview */}
        {show.overview ? (
          <View style={{ paddingHorizontal: 20, paddingVertical: 20, gap: 10 }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Sinopse</Text>
            <Text style={{ color: colors.textMuted, fontSize: 14, lineHeight: 22 }}>{show.overview}</Text>
          </View>
        ) : null}

        {/* User Review */}
        {review && (
          <Pressable
            onPress={() => setReviewVisible(true)}
            style={{
              marginHorizontal: 20,
              marginBottom: 20,
              backgroundColor: colors.surface,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 16,
              gap: 10,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>Sua review</Text>
              <Ionicons name="pencil-outline" size={16} color={colors.textSubtle} />
            </View>
            {review.rating !== null && <StarRating value={review.rating} readonly size={18} />}
            <Text style={{ color: colors.textMuted, fontSize: 14, lineHeight: 20 }}>{review.text}</Text>
          </Pressable>
        )}

        {/* Cast */}
        {show.credits?.cast?.length > 0 && (
          <View style={{ marginBottom: 24 }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700', paddingHorizontal: 20, marginBottom: 14 }}>
              Elenco
            </Text>
            <FlatList
              data={show.credits?.cast.slice(0, 20)}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
              keyExtractor={(item) => `cast-${item.id}`}
              renderItem={({ item }) => (
                <Pressable onPress={() => router.push(`/person/${item.id}`)} style={{ width: 80, gap: 6 }}>
                  <PosterImage uri={profileUrl(item.profile_path)} width={80} height={80} borderRadius={40} />
                  <Text style={{ color: colors.textPrimary, fontSize: 12, fontWeight: '600', textAlign: 'center' }} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={{ color: colors.textSubtle, fontSize: 11, textAlign: 'center' }} numberOfLines={1}>
                    {item.character}
                  </Text>
                </Pressable>
              )}
            />
          </View>
        )}

        {/* Forum Posts */}
        {posts.length > 0 && (
          <View style={{ paddingHorizontal: 20, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>No Fórum</Text>
              <Pressable onPress={() => router.push('/post/create')}>
                <Text style={{ color: colors.accent, fontSize: 13, fontWeight: '600' }}>Postar</Text>
              </Pressable>
            </View>
            {posts.slice(0, 3).map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </View>
        )}
      </ScrollView>

      <ReviewForm
        visible={reviewVisible}
        onClose={() => setReviewVisible(false)}
        contentData={contentData}
        existingReview={review}
      />
    </View>
  );
}
