import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { supabase } from '@/lib/supabase';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const url = Linking.useURL();

  useEffect(() => {
    const handleOAuthCallback = async () => {
      try {
        if (!url) {
          router.replace('/login');
          return;
        }


        // Parse the URL to extract params
        const { queryParams } = Linking.parse(url);
        const accessToken = queryParams?.access_token as string;
        const refreshToken = queryParams?.refresh_token as string;
        const error = queryParams?.error as string;
        const errorDescription = queryParams?.error_description as string;

        if (error) {
          router.replace('/login');
          return;
        }

        if (accessToken) {
          // Complete the session with Supabase
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken || '',
          });

          if (sessionError) {
            router.replace('/login');
            return;
          }

          // Session is now set, navigate to documents
          setTimeout(() => {
            router.replace('/documents');
          }, 500);
        } else {
          // No access token in URL, check if session already exists
          const { data: { session } } = await supabase.auth.getSession();
          if (session) {
            router.replace('/documents');
          } else {
            router.replace('/login');
          }
        }
      } catch (error) {
        router.replace('/login');
      }
    };

    handleOAuthCallback();
  }, [url, router]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#6366f1" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});
