import { View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  useNotifications,
  useMarkRead,
  useMarkAllRead,
} from '@/features/notifications/use-notifications';
import { EmptyState } from '@/components/ui/empty-state';
import { colors } from '@/constants/colors';
import type { Notification } from '@/types/notifications';

function NotificationItem({ item }: { item: Notification }) {
  const markRead = useMarkRead();

  const icon: keyof typeof Ionicons.glyphMap =
    item.notification_type === 'like' ? 'heart' : 'chatbubble';
  const iconColor =
    item.notification_type === 'like' ? colors.accent : colors.info;

  const handlePress = () => {
    if (!item.is_read) {
      markRead.mutate(item.id);
    }
    router.push(`/post/${item.post_id}`);
  };

  return (
    <Pressable
      onPress={handlePress}
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 14,
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        backgroundColor: item.is_read ? 'transparent' : 'rgba(220,38,38,0.04)',
      }}
    >
      {!item.is_read && (
        <View
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 3,
            backgroundColor: colors.accent,
            borderTopRightRadius: 2,
            borderBottomRightRadius: 2,
          }}
        />
      )}
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ color: colors.text, fontSize: 14, lineHeight: 20 }}>
          {item.message}
        </Text>
        <Text style={{ color: colors.textSubtle, fontSize: 12, fontWeight: '600' }} numberOfLines={1}>
          {item.post_title}
        </Text>
        <Text style={{ color: colors.textSubtle, fontSize: 12 }}>
          {formatRelativeTime(item.created_at)}
        </Text>
      </View>
    </Pressable>
  );
}

function formatRelativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h}h`;
  const d = Math.floor(h / 24);
  return `há ${d}d`;
}

export default function NotificationsScreen() {
  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage, refetch } =
    useNotifications();
  const markAll = useMarkAllRead();

  const notifications = data?.pages.flatMap((p) => p.results) ?? [];
  const hasUnread = notifications.some((n) => !n.is_read);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 20,
          paddingVertical: 16,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: '700' }}>
          Notificações
        </Text>
        {hasUnread && (
          <Pressable
            onPress={() => markAll.mutate()}
            disabled={markAll.isPending}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
          >
            {markAll.isPending ? (
              <ActivityIndicator size="small" color={colors.textMuted} />
            ) : (
              <>
                <Ionicons name="checkmark-done" size={16} color={colors.textMuted} />
                <Text style={{ color: colors.textMuted, fontSize: 13, fontWeight: '600' }}>
                  Marcar todas
                </Text>
              </>
            )}
          </Pressable>
        )}
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.accent} style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <NotificationItem item={item} />}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          onRefresh={refetch}
          refreshing={false}
          ListEmptyComponent={
            <EmptyState
              title="Nenhuma notificação"
              subtitle="Quando alguém curtir ou comentar no seu post, você será avisado aqui."
            />
          }
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator color={colors.accent} style={{ padding: 16 }} />
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
}
