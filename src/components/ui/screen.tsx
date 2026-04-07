import { SafeAreaView, ScrollView, View, type ViewStyle } from 'react-native';
import { colors } from '@/constants/colors';

type Props = {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
};

export function Screen({ children, scrollable = false, style, contentStyle }: Props) {
  if (scrollable) {
    return (
      <SafeAreaView style={[{ flex: 1, backgroundColor: colors.bg }, style]}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[{ paddingBottom: 32 }, contentStyle]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: colors.bg }, style]}>
      <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
    </SafeAreaView>
  );
}
