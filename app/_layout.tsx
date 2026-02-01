import { useEffect, useCallback } from 'react';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '@/store/auth-store';
import { usePinStore } from '@/store/pin-store';

export default function RootLayout() {
  const { user, loading, initialize } = useAuthStore();
  const { isEnabled, isVerified, checkPinStatus } = usePinStore();
  const router = useRouter();

  const initAuth = useCallback(async () => {
    await initialize();
  }, [initialize]);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Main navigation logic
  useEffect(() => {
    const navigateUser = async () => {
      if (loading) return;

      if (!user) {
        router.replace('/login');
        return;
      }

      // User is authenticated, check PIN status
      await checkPinStatus();

      if (isEnabled && !isVerified) {
        // PIN is enabled but not verified - go to PIN entry
        router.replace('/pin-entry' as any);
      } else {
        // Either PIN disabled or already verified - go to documents
        router.replace('/documents');
      }
    };

    navigateUser();
  }, [user, loading, isEnabled, isVerified, checkPinStatus, router]);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="pin-entry" options={{ headerShown: false }} />
        <Stack.Screen name="pin-setup" options={{ headerShown: false, presentation: 'modal' }} />
        <Stack.Screen name="settings" options={{ headerShown: false }} />
        <Stack.Screen name="documents" options={{ headerShown: false }} />
        <Stack.Screen name="upload" options={{ headerShown: false }} />
        <Stack.Screen name="document/[id]" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
