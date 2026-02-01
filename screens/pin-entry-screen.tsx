/**
 * PIN Entry Screen - Screen for entering PIN to access documents
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { PinDots } from '@/components/pin-dots';
import { PinKeypad } from '@/components/pin-keypad';
import { usePinStore } from '@/store/pin-store';
import { useAuthStore } from '@/store/auth-store';

type EntryMode = 'verify' | 'disable' | 'change';

export function PinEntryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string }>();
  const mode = (params.mode as EntryMode) || 'verify';
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [shaking, setShaking] = useState(false);
  const { verifyPin, remainingAttempts, disablePin } = usePinStore();
  const { user, signOut } = useAuthStore();

  // Check PIN status on mount
  useEffect(() => {
    usePinStore.getState().checkPinStatus().finally(() => {
      setLoading(false);
    });
  }, []);

  const handleDigitPress = (digit: string) => {
    if (error) setError('');
    if (pin.length < 4) {
      setPin(pin + digit);
    }
  };

  const handleDeletePress = () => {
    if (error) setError('');
    setPin(pin.slice(0, -1));
  };

  // Auto-submit when PIN is complete
  useEffect(() => {
    if (pin.length === 4) {
      verifyPinEntry();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin]);

  const verifyPinEntry = async () => {
    if (!user?.id) {
      setError('User not authenticated');
      setShakeAndClear();
      return;
    }

    const result = await verifyPin(pin, user.id);

    if (result.success) {
      // PIN verified - handle based on mode
      if (mode === 'disable') {
        const disableResult = await disablePin();
        if (disableResult.error) {
          setError(disableResult.error);
          setShakeAndClear();
        } else {
          Alert.alert('PIN Disabled', 'PIN lock has been disabled.', [
            {
              text: 'OK',
              onPress: () => router.back(),
            },
          ]);
        }
      } else if (mode === 'change') {
        router.replace('/pin-setup');
      } else {
        // Normal verify mode - navigate to documents
        router.replace('/documents');
      }
    } else {
      setError(result.error || 'Incorrect PIN');
      setShakeAndClear();

      // Check if should sign out
      if (remainingAttempts <= 0) {
        Alert.alert(
          'Too Many Attempts',
          'You have exceeded the maximum number of attempts. Please sign in again.',
          [
            {
              text: 'Sign Out',
              onPress: async () => {
                await signOut();
                usePinStore.getState().resetVerification();
                router.replace('/login');
              },
            },
          ]
        );
      }
    }
  };

  const setShakeAndClear = () => {
    setShaking(true);
    setTimeout(() => {
      setShaking(false);
      setPin('');
    }, 500);
  };

  const handleForgotPin = () => {
    Alert.alert(
      'Forgot PIN?',
      'To reset your PIN, you need to sign out and log in again. You can then set up a new PIN.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            usePinStore.getState().resetVerification();
            await usePinStore.getState().disablePin();
            router.replace('/login');
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>
            {mode === 'disable' ? 'Disable PIN' : mode === 'change' ? 'Change PIN' : 'Enter PIN'}
          </Text>
          <Text style={styles.subtitle}>
            {mode === 'disable'
              ? 'Enter your PIN to disable PIN lock'
              : mode === 'change'
              ? 'Enter your current PIN'
              : 'Enter your PIN to access documents'}
          </Text>
        </View>

        <View style={[styles.dotsContainer, shaking && styles.shakeContainer]}>
          <PinDots count={pin.length} error={!!error} />
        </View>

        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : (
          <View style={styles.placeholder} />
        )}

        <PinKeypad
          onDigitPress={handleDigitPress}
          onDeletePress={handleDeletePress}
          disabled={pin.length === 4 || !!error}
        />

        {mode === 'verify' && (
          <TouchableOpacity style={styles.forgotLink} onPress={handleForgotPin}>
            <Text style={styles.forgotText}>Forgot PIN?</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    textAlign: 'center',
    minHeight: 20,
    marginBottom: 16,
  },
  placeholder: {
    height: 20,
  },
  shakeContainer: {
    // Shake animation would be applied here
  },
  forgotLink: {
    alignSelf: 'center',
    marginTop: 32,
    padding: 8,
  },
  forgotText: {
    fontSize: 14,
    color: '#6366F1',
    fontWeight: '500',
  },
  dotsContainer: {
    marginBottom: 32,
  },
});
