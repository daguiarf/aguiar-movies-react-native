import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSearch } from '@/features/tmdb/use-search';
import { useCreatePost } from '@/features/forum/use-create-post';
import { PosterImage } from '@/components/poster-image';
import { posterUrl } from '@/constants/tmdb';
import { getApiErrorMessage } from '@/utils/form-errors';
import { colors } from '@/constants/colors';
import type { ContentData } from '@/types/content';
import type { SearchResult, MovieResult, TvResult } from '@/types/tmdb';

type Step = 'search' | 'write';

export default function CreatePostScreen() {
  const [step, setStep] = useState<Step>('search');
  const [query, setQuery] = useState('');
  const [selectedContent, setSelectedContent] = useState<ContentData | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { data, isLoading } = useSearch(query);
  const createPost = useCreatePost();

  const results = (data?.pages.flatMap((p) => p.results) ?? []).filter(
    (r) => r.media_type === 'movie' || r.media_type === 'tv',
  );

  const handleSelectContent = (item: SearchResult) => {
    if (item.media_type !== 'movie' && item.media_type !== 'tv') return;
    const typed = item as MovieResult | TvResult;
    setSelectedContent({
      tmdb_id: item.id,
      media_type: item.media_type,
      title: 'title' in typed ? typed.title : typed.name,
      poster_path: typed.poster_path ?? '',
    });
    setStep('write');
  };

  const handleSubmit = async () => {
    if (!selectedContent) return;
    if (!title.trim()) {
      setError('Informe um título para o post');
      return;
    }
    if (!content.trim()) {
      setError('Escreva o conteúdo do post');
      return;
    }
    setError(null);
    try {
      await createPost.mutateAsync({
        content_reference_data: selectedContent,
        title: title.trim(),
        content: content.trim(),
      });
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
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
          <Pressable onPress={() => (step === 'write' ? setStep('search') : router.back())} hitSlop={8}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </Pressable>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
            {step === 'search' ? 'Selecionar conteúdo' : 'Novo post'}
          </Text>
          <View style={{ width: 22 }} />
        </View>
      </SafeAreaView>

      {step === 'search' ? (
        <View style={{ flex: 1 }}>
          {/* Search Input */}
          <View style={{ padding: 16 }}>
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
                placeholder="Buscar filme ou série..."
                placeholderTextColor={colors.textSubtle}
                autoCorrect={false}
                autoFocus
                style={{ flex: 1, color: colors.text, fontSize: 15 }}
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
          ) : (
            <ScrollView keyboardShouldPersistTaps="handled">
              {results.map((item) => {
                const typed = item as MovieResult | TvResult;
                const title = 'title' in typed ? typed.title : typed.name;
                const year = ('release_date' in typed ? typed.release_date : (typed as TvResult).first_air_date ?? '')?.slice(0, 4);

                return (
                  <Pressable
                    key={`${item.media_type}-${item.id}`}
                    onPress={() => handleSelectContent(item)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 14,
                      paddingVertical: 12,
                      paddingHorizontal: 16,
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    }}
                  >
                    <PosterImage
                      uri={posterUrl(typed.poster_path, 'w185')}
                      width={46}
                      height={66}
                      borderRadius={8}
                    />
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={{ color: colors.text, fontSize: 15, fontWeight: '600' }} numberOfLines={2}>
                        {title}
                      </Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <View
                          style={{
                            backgroundColor: item.media_type === 'movie' ? '#1e3370' : '#1a3324',
                            borderRadius: 4,
                            paddingHorizontal: 6,
                            paddingVertical: 2,
                          }}
                        >
                          <Text
                            style={{
                              color: item.media_type === 'movie' ? '#93c5fd' : '#6ee7b7',
                              fontSize: 10,
                              fontWeight: '700',
                            }}
                          >
                            {item.media_type === 'movie' ? 'FILME' : 'SÉRIE'}
                          </Text>
                        </View>
                        {year ? <Text style={{ color: colors.textSubtle, fontSize: 13 }}>{year}</Text> : null}
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                  </Pressable>
                );
              })}
              {query.length >= 2 && results.length === 0 && !isLoading && (
                <View style={{ padding: 40, alignItems: 'center', gap: 8 }}>
                  <Ionicons name="search-outline" size={40} color={colors.muted} />
                  <Text style={{ color: colors.textMuted, fontSize: 15 }}>Nenhum resultado</Text>
                </View>
              )}
            </ScrollView>
          )}
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 20, gap: 20 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Selected Content */}
          {selectedContent && (
            <Pressable
              onPress={() => setStep('search')}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                backgroundColor: colors.surface,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 12,
              }}
            >
              <PosterImage
                uri={posterUrl(selectedContent.poster_path, 'w185')}
                width={44}
                height={66}
                borderRadius={8}
              />
              <View style={{ flex: 1, gap: 4 }}>
                <View
                  style={{
                    backgroundColor:
                      selectedContent.media_type === 'movie' ? '#1e3370' : '#1a3324',
                    borderRadius: 4,
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    alignSelf: 'flex-start',
                  }}
                >
                  <Text
                    style={{
                      color: selectedContent.media_type === 'movie' ? '#93c5fd' : '#6ee7b7',
                      fontSize: 10,
                      fontWeight: '700',
                    }}
                  >
                    {selectedContent.media_type === 'movie' ? 'FILME' : 'SÉRIE'}
                  </Text>
                </View>
                <Text style={{ color: colors.textSecondary, fontSize: 14, fontWeight: '600' }} numberOfLines={1}>
                  {selectedContent.title}
                </Text>
              </View>
              <Text style={{ color: colors.accent, fontSize: 12, fontWeight: '600' }}>Trocar</Text>
            </Pressable>
          )}

          {/* Title */}
          <View style={{ gap: 8 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 14, fontWeight: '500' }}>Título</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Título do post"
              placeholderTextColor={colors.textSubtle}
              style={{
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                paddingHorizontal: 16,
                height: 50,
                color: colors.text,
                fontSize: 15,
              }}
              maxLength={200}
            />
          </View>

          {/* Content */}
          <View style={{ gap: 8 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 14, fontWeight: '500' }}>Conteúdo</Text>
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Escreva seu post..."
              placeholderTextColor={colors.textSubtle}
              multiline
              numberOfLines={6}
              style={{
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                padding: 16,
                color: colors.text,
                fontSize: 14,
                minHeight: 140,
                textAlignVertical: 'top',
              }}
            />
          </View>

          {error ? (
            <Text style={{ color: colors.accentLight, fontSize: 13 }}>{error}</Text>
          ) : null}

          <Pressable
            onPress={handleSubmit}
            disabled={createPost.isPending}
            style={{
              height: 54,
              borderRadius: 16,
              backgroundColor: createPost.isPending ? colors.accentDim : colors.accent,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {createPost.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>Publicar</Text>
            )}
          </Pressable>
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
}
