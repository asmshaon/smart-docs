/**
 * Auth store using Zustand
 */

import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { Platform } from 'react-native';
import type { AuthState } from '@/types/auth';
import { usePinStore } from '@/store/pin-store';

// Helper to get OAuth redirect URL dynamically
const getOAuthRedirectUrl = async () => {
  // Dynamically import AuthSession only when needed
  const { makeRedirectUri } = await import('expo-auth-session');

  // For web, use the current origin
  if (Platform.OS === 'web') {
    return `${window.location.origin}/auth`;
  }

  // For mobile, use makeRedirectUri
  // This automatically handles Expo Go, dev builds, and production
  return makeRedirectUri({
    path: '/auth',
    scheme: 'personaldocs',
  });
};

interface AuthStore extends AuthState {
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null; url?: string }>;
  signOut: () => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  session: null,
  loading: true,

  initialize: async () => {
    set({ loading: true });

    // Get initial session
    const { data: { session } } = await supabase.auth.getSession();

    if (session?.user) {
      set({
        user: { id: session.user.id, email: session.user.email ?? '' },
        session,
        loading: false,
      });
    } else {
      set({ user: null, session: null, loading: false });
    }

    // Listen for auth changes (subscription will persist for app lifetime)
    supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) {
          set({
            user: { id: session.user.id, email: session.user.email ?? '' },
            session,
          });
        } else {
          set({ user: null, session: null });
        }
      }
    );
  },

  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { error: JSON.stringify(error) };
    }

    // Session will be set by onAuthStateChange listener
    return { error: null };
  },

  signUp: async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  },

  signInWithGoogle: async () => {
    // Get the redirect URL dynamically
    const redirectTo = await getOAuthRedirectUrl();

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        skipBrowserRedirect: false,
      },
    });

    if (error) {
      return { error: error.message };
    }

    // OAuth URL is in data.url - open it in browser
    if (data?.url) {
      // Return the URL for the component to open
      return { error: null, url: data.url };
    }

    return { error: 'Failed to initiate Google Sign-In' };
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, session: null });
    // Reset PIN verification when signing out
    usePinStore.getState().resetVerification();
  },
}));
