import { Pressable, View, Text } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PosterImage } from './poster-image';
import { posterUrl } from '@/constants/tmdb';
import { colors } from '@/constants/colors';

type Props = {
  id: number;
  title: string;
  posterPath: string | null;
  voteAverage?: number;
  year?: string;
  mediaType?: 'movie' | 'tv';
  width?: number;
};

export function MovieCard({
  id,
  title,
  posterPath,
  voteAverage,
  year,
  mediaType = 'movie',
  width = 130,
}: Props) {
  const height = Math.round(width * 1.5);

  const handlePress = () => {
    if (mediaType === 'tv') {
      router.push(`/tv/${id}`);
    } else {
      router.push(`/movie/${id}`);
    }
  };

  return (
    <Pressable onPress={handlePress} style={{ width, gap: 8 }}>
      <View style={{ position: 'relative' }}>
        <PosterImage uri={posterUrl(posterPath)} width={width} height={height} borderRadius={12} />
        {voteAverage !== undefined && voteAverage > 0 && (
          <View
            style={{
              position: 'absolute',
              top: 8,
              left: 8,
              backgroundColor: 'rgba(0,0,0,0.75)',
              borderRadius: 6,
              paddingHorizontal: 6,
              paddingVertical: 3,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 3,
            }}
          >
            <Ionicons name="star" size={10} color={colors.star} />
            <Text style={{ color: colors.text, fontSize: 11, fontWeight: '700' }}>
              {voteAverage.toFixed(1)}
            </Text>
          </View>
        )}
      </View>
      <View style={{ gap: 2 }}>
        <Text
          style={{ color: colors.textPrimary, fontSize: 13, fontWeight: '600' }}
          numberOfLines={2}
        >
          {title}
        </Text>
        {year ? (
          <Text style={{ color: colors.textSubtle, fontSize: 12 }}>{year}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}
