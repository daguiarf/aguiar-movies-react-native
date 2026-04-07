import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePersonDetail } from '@/features/tmdb/use-person-detail';
import { PosterImage } from '@/components/poster-image';
import { MovieCard } from '@/components/movie-card';
import { profileUrl, posterUrl } from '@/constants/tmdb';
import { colors } from '@/constants/colors';

function InfoRow({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Ionicons name={icon} size={14} color={colors.textSubtle} />
      <Text style={{ color: colors.textMuted, fontSize: 14 }}>{label}</Text>
    </View>
  );
}

export default function PersonDetailScreen() {
  const { tmdb_id } = useLocalSearchParams<{ tmdb_id: string }>();
  const { data: person, isLoading } = usePersonDetail(tmdb_id);

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  if (!person) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.textMuted }}>Pessoa não encontrada</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView>
        <Pressable
          onPress={() => router.back()}
          style={{
            margin: 16,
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
          <Ionicons name="arrow-back" size={20} color={colors.textMuted} />
        </Pressable>
      </SafeAreaView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Profile */}
        <View style={{ alignItems: 'center', paddingHorizontal: 20, paddingBottom: 24, gap: 16 }}>
          <PosterImage
            uri={profileUrl(person.profile_path, 'h632')}
            width={120}
            height={120}
            borderRadius={60}
          />
          <View style={{ alignItems: 'center', gap: 6 }}>
            <Text style={{ color: colors.text, fontSize: 24, fontWeight: '800', textAlign: 'center' }}>
              {person.name}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: 14 }}>
              {person.known_for_department}
            </Text>
          </View>

          <View style={{ gap: 8, alignItems: 'flex-start', width: '100%' }}>
            {person.birthday && (
              <InfoRow icon="calendar-outline" label={formatDate(person.birthday)} />
            )}
            {person.place_of_birth && (
              <InfoRow icon="location-outline" label={person.place_of_birth} />
            )}
            {person.deathday && (
              <InfoRow icon="ribbon-outline" label={`Falecimento: ${formatDate(person.deathday)}`} />
            )}
          </View>
        </View>

        {/* Biography */}
        {person.biography ? (
          <View style={{ paddingHorizontal: 20, marginBottom: 28, gap: 10 }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Biografia</Text>
            <Text style={{ color: colors.textMuted, fontSize: 14, lineHeight: 22 }}>
              {person.biography}
            </Text>
          </View>
        ) : null}

        {/* Known For */}
        {person.known_for?.length > 0 && (
          <View>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700', paddingHorizontal: 20, marginBottom: 14 }}>
              Conhecido por
            </Text>
            <FlatList
              data={person.known_for}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
              keyExtractor={(item) => `kf-${item.id}-${item.media_type}`}
              renderItem={({ item }) => (
                <MovieCard
                  id={item.id}
                  title={item.title ?? item.name ?? ''}
                  posterPath={item.poster_path}
                  voteAverage={item.vote_average}
                  year={(item.release_date ?? item.first_air_date ?? '').slice(0, 4)}
                  mediaType={item.media_type}
                />
              )}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
}
