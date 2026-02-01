/**
 * Themed Switch Component - Toggle switch that adapts to theme
 */

import React from 'react';
import { Switch, StyleSheet } from 'react-native';
import { useTheme } from '@react-navigation/native';

interface ThemedSwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

export function ThemedSwitch({ value, onValueChange, disabled = false }: ThemedSwitchProps) {
  const theme = useTheme();

  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      trackColor={{ false: '#E5E7EB', true: '#6366F1' }}
      thumbColor={disabled ? '#9CA3AF' : '#fff'}
      ios_backgroundColor="#E5E7EB"
    />
  );
}
