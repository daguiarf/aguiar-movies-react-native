import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/colors';
import { StarRating } from './star-rating';
import { useCreateReview, useUpdateReview, useDeleteReview } from '@/features/reviews/use-reviews';
import { getApiErrorMessage } from '@/utils/form-errors';
import type { ContentData } from '@/types/content';
import type { Review } from '@/types/reviews';

type Props = {
  visible: boolean;
  onClose: () => void;
  contentData: ContentData;
  existingReview?: Review;
};

export function ReviewForm({ visible, onClose, contentData, existingReview }: Props) {
  const [text, setText] = useState(existingReview?.text ?? '');
  const [rating, setRating] = useState<number | null>(existingReview?.rating ?? null);
  const [error, setError] = useState<string | null>(null);

  const createReview = useCreateReview();
  const updateReview = useUpdateReview();
  const deleteReview = useDeleteReview();

  const isPending =
    createReview.isPending || updateReview.isPending || deleteReview.isPending;

  const handleSubmit = async () => {
    if (!text.trim()) {
      setError('Escreva algo sobre o conteúdo');
      return;
    }
    setError(null);

    try {
      if (existingReview) {
        await updateReview.mutateAsync({ id: existingReview.id, text, rating });
      } else {
        await createReview.mutateAsync({ content_data: contentData, text, rating });
      }
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!existingReview) return;
    try {
      await deleteReview.mutateAsync(existingReview.id);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)' }}
          onPress={onClose}
        />
        <View
          style={{
            backgroundColor: colors.surface,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            padding: 24,
            gap: 20,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>
              {existingReview ? 'Editar review' : 'Sua review'}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.textMuted} />
            </Pressable>
          </View>

          <View style={{ gap: 8 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Nota</Text>
            <StarRating value={rating} onChange={setRating} size={28} />
          </View>

          <View style={{ gap: 8 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Texto</Text>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="O que você achou?"
              placeholderTextColor={colors.textSubtle}
              multiline
              numberOfLines={4}
              style={{
                backgroundColor: colors.surface2,
                borderWidth: 1,
                borderColor: error ? colors.error : colors.border,
                borderRadius: 12,
                padding: 14,
                color: colors.text,
                fontSize: 14,
                minHeight: 100,
                textAlignVertical: 'top',
              }}
            />
            {error ? (
              <Text style={{ color: colors.accentLight, fontSize: 13 }}>{error}</Text>
            ) : null}
          </View>

          <View style={{ flexDirection: 'row', gap: 12 }}>
            {existingReview ? (
              <Pressable
                onPress={handleDelete}
                disabled={isPending}
                style={{
                  height: 50,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: colors.error,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: 20,
                }}
              >
                <Ionicons name="trash-outline" size={20} color={colors.error} />
              </Pressable>
            ) : null}

            <Pressable
              onPress={handleSubmit}
              disabled={isPending}
              style={{
                flex: 1,
                height: 50,
                borderRadius: 14,
                backgroundColor: isPending ? colors.accentDim : colors.accent,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isPending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>
                  {existingReview ? 'Salvar' : 'Publicar'}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
