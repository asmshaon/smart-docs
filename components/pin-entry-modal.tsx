/**
 * PIN Entry Modal - Modal for entering/confirming PIN without leaving current screen
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';
import { PinDots } from '@/components/pin-dots';
import { PinKeypad } from '@/components/pin-keypad';

type ModalMode = 'enable' | 'disable';

interface PinEntryModalProps {
  visible: boolean;
  mode: ModalMode;
  onClose: () => void;
  onSuccess: (pin: string) => void; // Always passes the entered PIN
  onError: (error: string) => void;
}

export function PinEntryModal({
  visible,
  mode,
  onClose,
  onSuccess,
  onError,
}: PinEntryModalProps) {
  const [stage, setStage] = useState<'enter' | 'confirm'>('enter');
  const [pin, setPin] = useState('');
  const [originalPin, setOriginalPin] = useState('');
  const [error, setError] = useState('');

  // Reset state when modal opens or mode changes
  useEffect(() => {
    if (visible) {
      setStage('enter');
      setPin('');
      setOriginalPin('');
      setError('');
    }
  }, [visible, mode]);

  const getTitle = () => {
    if (mode === 'enable') {
      if (stage === 'confirm') return 'Confirm PIN';
      return 'Create PIN';
    }
    return 'Enter PIN';
  };

  const getSubtitle = () => {
    if (mode === 'enable') {
      if (stage === 'confirm') return 'Enter your PIN again to confirm';
      return 'Enter a 4-digit PIN to protect your documents';
    }
    return 'Enter your current PIN to disable PIN lock';
  };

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

  // Auto-submit or advance when PIN is complete
  useEffect(() => {
    if (pin.length === 4) {
      if (mode === 'disable') {
        // For disable, pass PIN to parent for verification
        onSuccess(pin);
        setPin(''); // Reset PIN after submission
      } else if (mode === 'enable') {
        if (stage === 'enter') {
          setOriginalPin(pin);
          setStage('confirm');
          setPin('');
        } else if (stage === 'confirm') {
          if (pin === originalPin) {
            onSuccess(pin);
            setPin(''); // Reset PIN after submission
          } else {
            setError('PINs do not match');
            onError('PINs do not match');
            setPin('');
          }
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin, mode, stage, originalPin]);

  const handleClose = () => {
    setPin('');
    setError('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback onPress={handleClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={() => {}}>
            <View style={styles.modalContainer}>
              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.title}>{getTitle()}</Text>
                <Text style={styles.subtitle}>{getSubtitle()}</Text>
              </View>

              {/* PIN Dots */}
              <PinDots count={pin.length} error={!!error} />

              {/* Error Message */}
              {error ? (
                <Text style={styles.errorText}>{error}</Text>
              ) : (
                <View style={styles.placeholder} />
              )}

              {/* Keypad */}
              <PinKeypad
                onDigitPress={handleDigitPress}
                onDeletePress={handleDeletePress}
                disabled={pin.length === 4 || !!error}
              />

              {/* Cancel Button */}
              <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    maxWidth: 360,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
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
  cancelButton: {
    marginTop: 16,
    padding: 12,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#6366F1',
    fontWeight: '500',
  },
});
