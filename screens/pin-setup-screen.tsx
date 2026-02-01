/**
 * PIN Setup Screen - Screen for creating a new PIN
 * Two-stage process: Enter PIN → Confirm PIN
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { PinDots } from '@/components/pin-dots';
import { PinKeypad } from '@/components/pin-keypad';
import { usePinStore } from '@/store/pin-store';
import { useAuthStore } from '@/store/auth-store';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

type SetupStage = 'enter' | 'confirm' | 'success';

export function PinSetupScreen() {
  const router = useRouter();
  const [stage, setStage] = useState<SetupStage>('enter');
  const [pin, setPin] = useState('');
  const [originalPin, setOriginalPin] = useState(''); // Store PIN from stage 1
  const [confirmedPin, setConfirmedPin] = useState('');
  const [error, setError] = useState('');
  const { enablePin } = usePinStore();
  const { user } = useAuthStore();

  const handleDigitPress = (digit: string) => {
    if (error) setError('');

    if (stage === 'enter') {
      if (pin.length < 4) {
        setPin(pin + digit);
      }
    } else if (stage === 'confirm') {
      if (confirmedPin.length < 4) {
        setConfirmedPin(confirmedPin + digit);
      }
    }
  };

  const handleDeletePress = () => {
    if (error) setError('');

    if (stage === 'enter') {
      setPin(pin.slice(0, -1));
    } else if (stage === 'confirm') {
      setConfirmedPin(confirmedPin.slice(0, -1));
    }
  };

  // Auto-advance when PIN is complete
  if (stage === 'enter' && pin.length === 4) {
    setOriginalPin(pin); // Store the original PIN
    setStage('confirm');
    setPin('');
  }

  // Handle confirmation
  if (stage === 'confirm' && confirmedPin.length === 4) {
    // Note: We need to store the original PIN from stage 1
    // For now, we'll handle this in useEffect
  }

  React.useEffect(() => {
    const handleConfirmation = async () => {
      if (stage === 'confirm' && confirmedPin.length === 4) {
        // Compare with original PIN from stage 1
        if (confirmedPin !== originalPin) {
          setError('PINs do not match');
          setConfirmedPin('');
          return;
        }

        if (!user?.id) {
          setError('User not authenticated');
          return;
        }

        const result = await enablePin(confirmedPin, user.id);

        if (result.error) {
          setError(result.error);
          setConfirmedPin('');
          return;
        }

        setStage('success');
        // Navigate back to settings after a delay
        setTimeout(() => {
          router.back();
        }, 1500);
      }
    };

    handleConfirmation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, confirmedPin, originalPin]);

  const handleCancel = () => {
    router.back();
  };

  const getTitle = () => {
    if (stage === 'success') return 'PIN Enabled!';
    if (stage === 'confirm') return 'Confirm PIN';
    return 'Create PIN';
  };

  const getSubtitle = () => {
    if (stage === 'success') return 'Your documents are now protected';
    if (stage === 'confirm') return 'Enter your PIN again to confirm';
    return 'Enter a 4-digit PIN to protect your documents';
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        {/* Header with back button */}
        <View style={styles.header}>
          {stage !== 'success' && (
            <TouchableOpacity style={styles.backButton} onPress={handleCancel}>
              <Text style={styles.backText}>← Cancel</Text>
            </TouchableOpacity>
          )}
          <View style={styles.headerText}>
            <Text style={styles.title}>{getTitle()}</Text>
            <Text style={styles.subtitle}>{getSubtitle()}</Text>
          </View>
        </View>

        {stage !== 'success' && (
          <>
            <PinDots count={stage === 'enter' ? pin.length : confirmedPin.length} error={!!error} />

            {error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : (
                <View style={styles.placeholder} />
              )}
          </>
        )}

        {stage === 'success' ? (
          <View style={styles.successContainer}>
            <Text style={styles.successText}>✓</Text>
          </View>
        ) : (
          <PinKeypad
            onDigitPress={handleDigitPress}
            onDeletePress={handleDeletePress}
            disabled={
              (stage === 'enter' && pin.length === 4) ||
              (stage === 'confirm' && confirmedPin.length === 4) ||
              !!error
            }
          />
        )}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 48,
  },
  header: {
    marginBottom: 48,
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 0,
    padding: 8,
  },
  backText: {
    fontSize: 16,
    color: '#6366F1',
  },
  headerText: {
    alignItems: 'center',
    paddingTop: 40,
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
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successText: {
    fontSize: 64,
    color: '#10B981',
  },
});
