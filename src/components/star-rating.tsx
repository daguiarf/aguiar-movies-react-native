import { View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/colors';

type Props = {
  value: number | null;
  onChange?: (rating: number) => void;
  size?: number;
  readonly?: boolean;
};

export function StarRating({ value, onChange, size = 24, readonly = false }: Props) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = value !== null && value >= star;
        return (
          <Pressable
            key={star}
            onPress={readonly ? undefined : () => onChange?.(star)}
            disabled={readonly}
            hitSlop={4}
          >
            <Ionicons
              name={filled ? 'star' : 'star-outline'}
              size={size}
              color={filled ? colors.star : colors.borderLight}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
