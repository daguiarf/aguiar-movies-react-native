import { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSearch } from '@/features/tmdb/use-search';
import { PosterImage } from '@/components/poster-image';
import { posterUrl, profileUrl } from '@/constants/tmdb';
import { colors } from '@/constants/colors';
import type { SearchResult } from '@/types/tmdb';

function ResultItem({ item }: { item: SearchResult }) {
  const handlePress = () => {
    if (item.media_type === 'movie') {
      router.push(`/movie/${item.id}`);
    } else if (item.media_type === 'tv') {
      router.push(`/tv/${item.id}`);
    } else {
      router.push(`/person/${item.id}`);
    }
  };

  const title =
    item.media_type === 'movie'
      ? (item as { title: string }).title
      : item.media_type === 'tv'
        ? (item as { name: string }).name
        : (item as { name: string }).name;

  const subtitle =
    item.media_type === 'movie'
      ? `Filme · ${(item as { release_date?: string }).release_date?.slice(0, 4) ?? ''}`
      : item.media_type === 'tv'
        ? `Série · ${(item as { first_air_date?: string }).first_air_date?.slice(0, 4) ?? ''}`
        : `Pessoa · ${(item as { known_for_department?: string }).known_for_department ?? ''}`;

  const imageUri =
    item.media_type === 'person'
      ? profileUrl((item as { profile_path: string | null }).profile_path, 'w185')
      : posterUrl((item as { poster_path: string | null }).poster_path, 'w185');

  const typeColor =
    item.media_type === 'movie'
      ? '#1e3370'
      : item.media_type === 'tv'
        ? '#1a3324'
        : '#2d1b4e';

  const typeTextColor =
    item.media_type === 'movie'
      ? '#93c5fd'
      : item.media_type === 'tv'
        ? '#6ee7b7'
        : '#c4b5fd';

  const typeLabel =
    item.media_type === 'movie' ? 'FILME' : item.media_type === 'tv' ? 'SÉRIE' : 'PESSOA';

  return (
    <Pressable
      onPress={handlePress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <PosterImage
        uri={imageUri}
        width={46}
        height={66}
        borderRadius={8}
      />
      <View style={{ flex: 1, gap: 4 }}>
        <Text
          style={{ color: colors.text, fontSize: 15, fontWeight: '600' }}
          numberOfLines={2}
        >
          {title}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View
            style={{
              backgroundColor: typeColor,
              borderRadius: 4,
              paddingHorizontal: 6,
              paddingVertical: 2,
            }}
          >
            <Text style={{ color: typeTextColor, fontSize: 10, fontWeight: '700' }}>
              {typeLabel}
            </Text>
          </View>
          <Text style={{ color: colors.textSubtle, fontSize: 13 }} numberOfLines={1}>
            {subtitle.split(' · ')[1]}
          </Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.muted} />
    </Pressable>
  );
}

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useSearch(query);

  const results = data?.pages.flatMap((p) => p.results) ?? [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Search Input */}
      <View style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.surface,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: colors.border,
            paddingHorizontal: 14,
            height: 50,
            gap: 10,
          }}
        >
          <Ionicons name="search" size={18} color={colors.textSubtle} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Filmes, séries, pessoas..."
            placeholderTextColor={colors.textSubtle}
            autoCorrect={false}
            style={{ flex: 1, color: colors.text, fontSize: 15 }}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.textSubtle} />
            </Pressable>
          )}
        </View>
      </View>

      {isLoading && query.length >= 2 ? (
        <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
      ) : results.length > 0 ? (
        <FlatList
          data={results}
          keyExtractor={(item) => `${item.media_type}-${item.id}`}
          renderItem={({ item }) => <ResultItem item={item} />}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator color={colors.accent} style={{ padding: 16 }} />
            ) : null
          }
          keyboardShouldPersistTaps="handled"
        />
      ) : query.length >= 2 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Ionicons name="search-outline" size={48} color={colors.muted} />
          <Text style={{ color: colors.textMuted, fontSize: 16, fontWeight: '600' }}>
            Nenhum resultado
          </Text>
          <Text style={{ color: colors.textSubtle, fontSize: 14 }}>
            Tente outro termo de busca
          </Text>
        </View>
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Ionicons name="film-outline" size={48} color={colors.muted} />
          <Text style={{ color: colors.textMuted, fontSize: 16, fontWeight: '600' }}>
            Busque por qualquer coisa
          </Text>
          <Text style={{ color: colors.textSubtle, fontSize: 14 }}>
            Filmes, séries ou pessoas
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}
