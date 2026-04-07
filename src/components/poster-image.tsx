import { View } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '@/constants/colors';

type Props = {
  uri: string | null;
  width: number;
  height: number;
  borderRadius?: number;
};

export function PosterImage({ uri, width, height, borderRadius = 10 }: Props) {
  return (
    <View
      style={{
        width,
        height,
        borderRadius,
        backgroundColor: colors.surface,
        overflow: 'hidden',
      }}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width, height }}
          contentFit="cover"
          transition={200}
        />
      ) : (
        <View
          style={{
            width,
            height,
            backgroundColor: colors.surface2,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        />
      )}
    </View>
  );
}
