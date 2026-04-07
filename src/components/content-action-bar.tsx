import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/colors';
import { useToggleFavorite } from '@/features/favorites/use-favorites';
import { useToggleWatchlist } from '@/features/watchlist/use-watchlist';
import type { ContentData } from '@/types/content';

type Props = {
  contentData: ContentData;
  onReviewPress?: () => void;
  hasReview?: boolean;
};

export function ContentActionBar({ contentData, onReviewPress, hasReview }: Props) {
  const { isFavorite, toggle: toggleFavorite, isPending: fPending } =
    useToggleFavorite(contentData.tmdb_id);
  const { isInWatchlist, isWatched, toggle: toggleWatchlist, isPending: wPending } =
    useToggleWatchlist(contentData.tmdb_id);

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: colors.border,
        paddingVertical: 4,
      }}
    >
      <ActionButton
        icon={isFavorite ? 'heart' : 'heart-outline'}
        label={isFavorite ? 'Favoritado' : 'Favoritar'}
        color={isFavorite ? colors.accent : colors.textMuted}
        onPress={() => toggleFavorite(contentData)}
        loading={fPending}
      />
      <Separator />
      <ActionButton
        icon={
          isWatched
            ? 'checkmark-circle'
            : isInWatchlist
              ? 'time'
              : 'add-circle-outline'
        }
        label={isWatched ? 'Assistido' : isInWatchlist ? 'Na lista' : 'Watchlist'}
        color={isWatched ? colors.success : isInWatchlist ? colors.info : colors.textMuted}
        onPress={() => toggleWatchlist(contentData)}
        loading={wPending}
      />
      <Separator />
      <ActionButton
        icon={hasReview ? 'star' : 'star-outline'}
        label={hasReview ? 'Sua review' : 'Avaliar'}
        color={hasReview ? colors.star : colors.textMuted}
        onPress={onReviewPress}
      />
    </View>
  );
}

function Separator() {
  return (
    <View style={{ width: 1, backgroundColor: colors.border, marginVertical: 8 }} />
  );
}

function ActionButton({
  icon,
  label,
  color,
  onPress,
  loading,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  onPress?: () => void;
  loading?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        gap: 4,
      }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={color} />
      ) : (
        <Ionicons name={icon} size={22} color={color} />
      )}
      <Text style={{ color, fontSize: 11, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}
