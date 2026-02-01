/**
 * PIN Keypad Component - Numeric keypad for PIN entry
 * 1-9 in 3x3 grid, 0 at bottom center, backspace on right
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PinKeypadProps {
  onDigitPress: (digit: string) => void;
  onDeletePress: () => void;
  disabled?: boolean;
}

export function PinKeypad({ onDigitPress, onDeletePress, disabled = false }: PinKeypadProps) {
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];

  return (
    <View style={styles.container}>
      {digits.map((digit, index) => {
        const isEmpty = digit === '';
        const isBackspace = digit === '⌫';

        if (isEmpty) {
          return <View key={index} style={styles.emptyKey} />;
        }

        if (isBackspace) {
          return (
            <TouchableOpacity
              key={index}
              style={[styles.key, styles.backspaceKey]}
              onPress={onDeletePress}
              disabled={disabled}
              activeOpacity={0.7}
            >
              <Ionicons name="backspace-outline" size={24} color="#374151" />
            </TouchableOpacity>
          );
        }

        return (
          <TouchableOpacity
            key={index}
            style={[styles.key, disabled && styles.keyDisabled]}
            onPress={() => onDigitPress(digit)}
            disabled={disabled}
            activeOpacity={0.7}
          >
            <Text style={styles.keyText}>{digit}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  key: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: 36,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    margin: '1.5%',
  },
  keyDisabled: {
    opacity: 0.5,
  },
  keyText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#1F2937',
  },
  backspaceKey: {
    backgroundColor: 'transparent',
  },
  emptyKey: {
    width: '30%',
    aspectRatio: 1,
    margin: '1.5%',
  },
});
