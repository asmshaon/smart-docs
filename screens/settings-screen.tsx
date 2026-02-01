/**
 * Settings Screen - App settings including PIN lock configuration
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { usePinStore } from '@/store/pin-store';
import { useAuthStore } from '@/store/auth-store';
import { ThemedSwitch } from '@/components/themed-switch';

export function SettingsScreen() {
  const router = useRouter();
  const { isEnabled, checkPinStatus, disablePin } = usePinStore();
  const { signOut } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPinStatus = async () => {
      await checkPinStatus();
      setLoading(false);
    };

    loadPinStatus();
  }, [checkPinStatus]);

  const handlePinToggle = async (value: boolean) => {
    if (value) {
      // Enable PIN - navigate to setup screen
      router.push('/pin-setup');
    } else {
      // Disable PIN - require verification
      Alert.alert(
        'Disable PIN Lock',
        'Enter your current PIN to disable.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Enter PIN',
            onPress: () => router.push('/pin-entry?mode=disable'),
          },
        ]
      );
    }
  };

  const handleChangePin = () => {
    router.push('/pin-entry?mode=change');
  };

  const handleSignOut = async () => {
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
  };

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
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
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
