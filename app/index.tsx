// Index route - redirects based on auth state
import { View, ActivityIndicator } from 'react-native';
import { useAuthStore } from '@/store/auth-store';

export default function IndexScreen() {
  useAuthStore();

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#007AFF" />
    </View>
  );
}
