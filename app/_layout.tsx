import { useEffect, useCallback, useRef } from 'react';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '@/store/auth-store';
import { usePinStore } from '@/store/pin-store';

export default function RootLayout() {
  const { user, loading, initialize } = useAuthStore();
  const { isEnabled, isVerified, checkPinStatus } = usePinStore();
  const router = useRouter();
  const hasInitialized = useRef(false);
  const lastUserRef = useRef<string | null>(null);

  const initAuth = useCallback(async () => {
    await initialize();
  }, [initialize]);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Reset initialization flag when user changes (login/logout)
  useEffect(() => {
    const currentUserId = user?.id ?? null;
    if (currentUserId !== lastUserRef.current) {
      lastUserRef.current = currentUserId;
      hasInitialized.current = false;
    }
  }, [user]);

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

      // Only navigate once per user session, not on state changes
      if (hasInitialized.current) {
        return;
      }

      if (isEnabled && !isVerified) {
        // PIN is enabled but not verified - go to PIN entry
        router.replace('/pin-entry' as any);
      } else {
        // Either PIN disabled or already verified - go to documents
        router.replace('/documents');
      }

      hasInitialized.current = true;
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
