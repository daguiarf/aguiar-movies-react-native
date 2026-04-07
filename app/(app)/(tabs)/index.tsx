import {
  View,
  Text,
  Image,
  FlatList,
  ActivityIndicator,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/auth';
import { usePopularMovies } from '@/features/tmdb/use-popular-movies';
import { usePopularTv } from '@/features/tmdb/use-popular-tv';
import { MovieCard } from '@/components/movie-card';
import { colors } from '@/constants/colors';

const logo = require('../../../assets/logo.png');

function SectionHeader({ title }: { title: string }) {
  return (
    <View style={{ paddingHorizontal: 20, marginBottom: 14 }}>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>{title}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);

  const movies = usePopularMovies();
  const tv = usePopularTv();

  const allMovies = movies.data?.pages.flatMap((p) => p.results) ?? [];
  const allTv = tv.data?.pages.flatMap((p) => p.results) ?? [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Header */}
        <View style={{ paddingTop: 12, paddingBottom: 28 }}>
          {/* Logo centralizada + logout */}
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20 }}>
            <View style={{ flex: 1 }} />
            <Image
              source={logo}
              style={{ width: 130, height: 52 }}
              resizeMode="contain"
            />
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <Pressable
                onPress={signOut}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 19,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="log-out-outline" size={18} color={colors.textMuted} />
              </Pressable>
            </View>
          </View>

          {/* Saudação */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              marginTop: 10,
            }}
          >
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: colors.accent,
              }}
            />
            <Text style={{ color: colors.textMuted, fontSize: 13, letterSpacing: 0.4 }}>
              Olá, <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>{user?.username}</Text>
            </Text>
          </View>
        </View>

        <View style={{ marginBottom: 28 }}>
          <SectionHeader title="Filmes em Alta" />
          {movies.isLoading ? (
            <ActivityIndicator color={colors.accent} style={{ alignSelf: 'flex-start', paddingLeft: 20 }} />
          ) : (
            <FlatList
              data={allMovies}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
              keyExtractor={(item) => `movie-${item.id}`}
              onEndReached={() => {
                if (movies.hasNextPage && !movies.isFetchingNextPage) {
                  movies.fetchNextPage();
                }
              }}
              onEndReachedThreshold={0.5}
              ListFooterComponent={
                movies.isFetchingNextPage ? (
                  <View style={{ width: 50, justifyContent: 'center' }}>
                    <ActivityIndicator color={colors.accent} />
                  </View>
                ) : null
              }
              renderItem={({ item }) => (
                <MovieCard
                  id={item.id}
                  title={item.title}
                  posterPath={item.poster_path}
                  voteAverage={item.vote_average}
                  year={item.release_date?.slice(0, 4)}
                  mediaType="movie"
                />
              )}
            />
          )}
        </View>

        <View style={{ marginBottom: 28 }}>
          <SectionHeader title="Séries em Alta" />
          {tv.isLoading ? (
            <ActivityIndicator color={colors.accent} style={{ alignSelf: 'flex-start', paddingLeft: 20 }} />
          ) : (
            <FlatList
              data={allTv}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
              keyExtractor={(item) => `tv-${item.id}`}
              onEndReached={() => {
                if (tv.hasNextPage && !tv.isFetchingNextPage) {
                  tv.fetchNextPage();
                }
              }}
              onEndReachedThreshold={0.5}
              ListFooterComponent={
                tv.isFetchingNextPage ? (
                  <View style={{ width: 50, justifyContent: 'center' }}>
                    <ActivityIndicator color={colors.accent} />
                  </View>
                ) : null
              }
              renderItem={({ item }) => (
                <MovieCard
                  id={item.id}
                  title={item.name}
                  posterPath={item.poster_path}
                  voteAverage={item.vote_average}
                  year={item.first_air_date?.slice(0, 4)}
                  mediaType="tv"
                />
              )}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
