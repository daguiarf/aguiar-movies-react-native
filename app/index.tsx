import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store/auth';

export default function Index() {
  const user = useAuthStore((s) => s.user);
  const isHydrating = useAuthStore((s) => s.isHydrating);

  if (isHydrating) return null;

  return <Redirect href={user ? '/(app)/(tabs)' : '/(auth)/login'} />;
}
