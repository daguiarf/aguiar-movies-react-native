import { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFavorites } from '@/features/favorites/use-favorites';
import { useWatchlist } from '@/features/watchlist/use-watchlist';
import { removeFavorite } from '@/api/favorites';
import { removeFromWatchlist, updateWatchlistItem } from '@/api/watchlist';
import { useQueryClient } from '@tanstack/react-query';
import { PosterImage } from '@/components/poster-image';
import { EmptyState } from '@/components/ui/empty-state';
import { posterUrl } from '@/constants/tmdb';
import { colors } from '@/constants/colors';
import type { Favorite } from '@/types/favorites';
import type { WatchlistItem } from '@/types/watchlist';

type Tab = 'favorites' | 'watchlist';

function FavoriteCard({ item }: { item: Favorite }) {
  const queryClient = useQueryClient();
  const cd = item?.content;
  const mediaType = cd?.media_type;

  const handlePress = () => {
    if (mediaType === 'movie') router.push(`/movie/${cd?.tmdb_id}`);
    else if (mediaType === 'tv') router.push(`/tv/${cd?.tmdb_id}`);
  };

  const handleRemove = () => {
    Alert.alert('Remover', `Remover "${cd?.title}" dos favoritos?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          await removeFavorite(item.id);
          queryClient.invalidateQueries({ queryKey: ['favorites'] });
        },
      },
    ]);
  };

  return (
    <Pressable
      onPress={handlePress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        backgroundColor: colors.surface,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 12,
      }}
    >
      <PosterImage
        uri={posterUrl(cd?.poster_path ?? null, 'w185')}
        width={52}
        height={78}
        borderRadius={8}
      />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ color: colors.text, fontSize: 15, fontWeight: '600' }} numberOfLines={2}>
          {cd?.title}
        </Text>
        <View
          style={{
            backgroundColor: mediaType === 'movie' ? '#1e3370' : '#1a3324',
            borderRadius: 4,
            paddingHorizontal: 6,
            paddingVertical: 2,
            alignSelf: 'flex-start',
          }}
        >
          <Text
            style={{
              color: mediaType === 'movie' ? '#93c5fd' : '#6ee7b7',
              fontSize: 10,
              fontWeight: '700',
            }}
          >
            {mediaType === 'movie' ? 'FILME' : 'SÉRIE'}
          </Text>
        </View>
      </View>
      <Pressable onPress={handleRemove} hitSlop={8}>
        <Ionicons name="heart" size={22} color={colors.accent} />
      </Pressable>
    </Pressable>
  );
}

function WatchlistCard({ item }: { item: WatchlistItem }) {
  const queryClient = useQueryClient();
  const cd = item?.content;
  const mediaType = cd?.media_type;

  const handlePress = () => {
    if (mediaType === 'movie') router.push(`/movie/${cd?.tmdb_id}`);
    else if (mediaType === 'tv') router.push(`/tv/${cd?.tmdb_id}`);
  };

  const handleToggleWatched = async () => {
    await updateWatchlistItem(item.id, { watched: !item.watched });
    queryClient.invalidateQueries({ queryKey: ['watchlist'] });
  };

  const handleRemove = () => {
    Alert.alert('Remover', `Remover "${cd?.title}" da watchlist?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          await removeFromWatchlist(item.id);
          queryClient.invalidateQueries({ queryKey: ['watchlist'] });
        },
      },
    ]);
  };

  return (
    <Pressable
      onPress={handlePress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        backgroundColor: colors.surface,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 12,
      }}
    >
      <PosterImage
        uri={posterUrl(cd?.poster_path ?? null, 'w185')}
        width={52}
        height={78}
        borderRadius={8}
      />
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={{ color: colors.text, fontSize: 15, fontWeight: '600' }} numberOfLines={2}>
          {cd?.title}
        </Text>
        <Pressable
          onPress={handleToggleWatched}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            alignSelf: 'flex-start',
            backgroundColor: item.watched ? '#1a3324' : colors.surface2,
            borderRadius: 8,
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderWidth: 1,
            borderColor: item.watched ? '#166534' : colors.border,
          }}
        >
          <Ionicons
            name={item.watched ? 'checkmark-circle' : 'ellipse-outline'}
            size={14}
            color={item.watched ? colors.success : colors.textSubtle}
          />
          <Text
            style={{
              color: item.watched ? colors.success : colors.textSubtle,
              fontSize: 12,
              fontWeight: '600',
            }}
          >
            {item.watched ? 'Assistido' : 'Marcar como assistido'}
          </Text>
        </Pressable>
      </View>
      <Pressable onPress={handleRemove} hitSlop={8}>
        <Ionicons name="trash-outline" size={20} color={colors.textSubtle} />
      </Pressable>
    </Pressable>
  );
}

export default function ListsScreen() {
  const [activeTab, setActiveTab] = useState<Tab>('favorites');

  const { data: favorites, isLoading: favLoading } = useFavorites();
  const { data: watchlist, isLoading: wlLoading } = useWatchlist();

  const isLoading = activeTab === 'favorites' ? favLoading : wlLoading;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: 16 }}>
          Minhas Listas
        </Text>

        {/* Tab Switcher */}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: colors.surface,
            borderRadius: 12,
            padding: 4,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          {(['favorites', 'watchlist'] as Tab[]).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={{
                flex: 1,
                paddingVertical: 8,
                borderRadius: 10,
                alignItems: 'center',
                backgroundColor: activeTab === tab ? colors.accent : 'transparent',
              }}
            >
              <Text
                style={{
                  color: activeTab === tab ? '#fff' : colors.textMuted,
                  fontWeight: '700',
                  fontSize: 14,
                }}
              >
                {tab === 'favorites' ? 'Favoritos' : 'Watchlist'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
      ) : activeTab === 'favorites' ? (
        <FlatList
          data={favorites}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, gap: 10 }}
          renderItem={({ item }) => <FavoriteCard item={item} />}
          ListEmptyComponent={
            <EmptyState
              title="Nenhum favorito ainda"
              subtitle="Adicione filmes e séries aos favoritos nas páginas de detalhes."
            />
          }
        />
      ) : (
        <FlatList
          data={watchlist}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, gap: 10 }}
          renderItem={({ item }) => <WatchlistCard item={item} />}
          ListEmptyComponent={
            <EmptyState
              title="Watchlist vazia"
              subtitle="Adicione conteúdo à sua watchlist para controlar o que quer assistir."
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
