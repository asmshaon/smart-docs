/**
 * Settings Screen - App settings including PIN lock configuration
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { usePinStore } from '@/store/pin-store';
import { useAuthStore } from '@/store/auth-store';
import { ThemedSwitch } from '@/components/themed-switch';
import { PinEntryModal } from '@/components/pin-entry-modal';

type ModalMode = 'enable' | 'disable';

export function SettingsScreen() {
  const router = useRouter();
  const { isEnabled, checkPinStatus, disablePin, enablePin, verifyPin } = usePinStore();
  const { signOut, user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [pinModalMode, setPinModalMode] = useState<ModalMode>('enable');
  const pinModalModeRef = useRef<ModalMode>('enable');

  useEffect(() => {
    const loadPinStatus = async () => {
      await checkPinStatus();
      setLoading(false);
    };

    loadPinStatus();
  }, [checkPinStatus]);

  const handlePinToggle = useCallback(async (value: boolean) => {
    if (value) {
      // Enable PIN - show modal
      pinModalModeRef.current = 'enable';
      setPinModalMode('enable');
      setPinModalVisible(true);
    } else {
      // Disable PIN - show modal for verification
      pinModalModeRef.current = 'disable';
      setPinModalMode('disable');
      setPinModalVisible(true);
    }
  }, []);

  const handleModalClose = useCallback(() => {
    setPinModalVisible(false);
  }, []);

  const handleModalSuccess = useCallback(async (pin: string) => {
    const mode = pinModalModeRef.current;

    try {
      if (mode === 'enable' && user?.id) {
        // Enable PIN
        const result = await enablePin(pin, user.id);
        if (result.error) {
          Alert.alert('Error', result.error);
          setPinModalVisible(false);
        } else {
          Alert.alert('Success', 'PIN lock has been enabled.');
          await checkPinStatus();
          setPinModalVisible(false);
        }
      } else if (mode === 'disable' && user?.id) {
        // Verify PIN first, then disable
        const verifyResult = await verifyPin(pin, user.id);
        if (verifyResult.success) {
          const disableResult = await disablePin();
          if (disableResult.error) {
            Alert.alert('Error', disableResult.error);
          } else {
            Alert.alert('Success', 'PIN lock has been disabled.');
            await checkPinStatus();
          }
          setPinModalVisible(false);
        } else {
          Alert.alert('Error', verifyResult.error || 'Incorrect PIN');
          // Don't close modal - let user retry
        }
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred.');
      setPinModalVisible(false);
    }
  }, [user, enablePin, verifyPin, disablePin, checkPinStatus]);

  const handleModalError = useCallback((error: string) => {
    // Error is handled within the modal
  }, []);

  const handleChangePin = useCallback(() => {
    router.push('/pin-entry?mode=change');
  }, [router]);

  const handleSignOut = useCallback(async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            usePinStore.getState().resetVerification();
            router.replace('/login');
          },
        },
      ]
    );
  }, [router, signOut]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Security Section */}
        <Text style={styles.sectionTitle}>SECURITY</Text>

        <View style={styles.section}>
          <View style={styles.item}>
            <View style={styles.itemContent}>
              <Text style={styles.itemLabel}>Enable PIN Lock</Text>
              <Text style={styles.itemDescription}>
                Require PIN to access documents after signing in
              </Text>
            </View>
            <ThemedSwitch value={isEnabled} onValueChange={handlePinToggle} />
          </View>

          {isEnabled && (
            <>
              <View style={styles.divider} />
              <TouchableOpacity style={styles.item} onPress={handleChangePin}>
                <View style={styles.itemContent}>
                  <Text style={styles.itemLabel}>Change PIN</Text>
                  <Text style={styles.itemDescription}>
                    Update your PIN code
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Account Section */}
        <Text style={styles.sectionTitle}>ACCOUNT</Text>

        <View style={styles.section}>
          <TouchableOpacity style={styles.item} onPress={handleSignOut}>
            <View style={styles.itemContent}>
              <View style={styles.signOutContent}>
                <Ionicons name="log-out-outline" size={20} color="#EF4444" />
                <Text style={[styles.itemLabel, styles.itemLabelDestructive]}>Sign Out</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* App Info Section */}
        <Text style={styles.sectionTitle}>ABOUT</Text>

        <View style={styles.section}>
          <View style={styles.item}>
            <View style={styles.itemContent}>
              <Text style={styles.itemLabel}>App Version</Text>
              <Text style={styles.itemDescription}>1.0.0</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* PIN Entry Modal */}
      <PinEntryModal
        visible={pinModalVisible}
        mode={pinModalMode}
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
        onError={handleModalError}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  content: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 24,
    marginBottom: 8,
    marginLeft: 4,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 8,
    overflow: 'hidden',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  itemContent: {
    flex: 1,
  },
  signOutContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemLabel: {
    fontSize: 16,
    color: '#111827',
    marginBottom: 4,
  },
  itemLabelDestructive: {
    color: '#EF4444',
    marginLeft: 12,
  },
  itemDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E7EB',
    marginLeft: 16,
  },
});
