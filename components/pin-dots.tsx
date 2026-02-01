/**
 * PIN Dots Component - Visual indicator for PIN entry
 * Shows 4 circular dots that fill as digits are entered
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';

interface PinDotsProps {
  count: number; // Number of digits entered (0-4)
  error?: boolean; // Show error state
}

export function PinDots({ count, error = false }: PinDotsProps) {
  return (
    <View style={styles.container}>
      {[0, 1, 2, 3].map((index) => (
        <View
          key={index}
          style={[
            styles.dot,
            index < count && styles.filled,
            error && styles.error,
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginVertical: 32,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#E5E7EB',
    borderWidth: 2,
    borderColor: '#D1D5DB',
  },
  filled: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  error: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
  },
});
