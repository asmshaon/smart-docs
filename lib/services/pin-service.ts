/**
 * PIN Service - Handles PIN storage, validation, and management
 * Uses Expo SecureStore for secure data persistence
 */

import * as SecureStore from 'expo-secure-store';
import { hashPin } from '@/lib/utils/crypto';
import type { PinCode, PinService } from '@/types/pin';

// Storage keys
const KEYS = {
  ENABLED: 'personaldocs_pin_enabled',
  HASH: 'personaldocs_pin_hash',
  ATTEMPTS: 'personaldocs_pin_attempts',
  LOCKOUT_UNTIL: 'personaldocs_pin_lockout',
} as const;

const MAX_ATTEMPTS = 5;

/**
 * PIN Service Implementation
 */
export const pinService: PinService = {
  /**
   * Check if PIN lock is currently enabled
   */
  async isPinEnabled(): Promise<boolean> {
    try {
      const enabled = await SecureStore.getItemAsync(KEYS.ENABLED);
      return enabled === 'true';
    } catch (error) {
      console.error('Error checking PIN status:', error);
      return false;
    }
  },

  /**
   * Enable PIN lock with the provided PIN
   * @param pin - The 4-digit PIN code
   * @param userId - User ID for salting the hash
   */
  async enablePin(pin: PinCode, userId: string): Promise<{ error: string | null }> {
    try {
      // Validate PIN format
      if (!/^\d{4}$/.test(pin)) {
        return { error: 'PIN must be 4 digits' };
      }

      // Generate salted hash
      const hash = await hashPin(pin, userId);

      // Store PIN data
      await SecureStore.setItemAsync(KEYS.ENABLED, 'true');
      await SecureStore.setItemAsync(KEYS.HASH, hash);
      await SecureStore.setItemAsync(KEYS.ATTEMPTS, '0');
      await SecureStore.deleteItemAsync(KEYS.LOCKOUT_UNTIL);

      return { error: null };
    } catch (error) {
      console.error('Error enabling PIN:', error);
      return { error: 'Failed to enable PIN lock' };
    }
  },

  /**
   * Disable PIN lock and clear all PIN data
   */
  async disablePin(): Promise<{ error: string | null }> {
    try {
      await SecureStore.deleteItemAsync(KEYS.ENABLED);
      await SecureStore.deleteItemAsync(KEYS.HASH);
      await SecureStore.deleteItemAsync(KEYS.ATTEMPTS);
      await SecureStore.deleteItemAsync(KEYS.LOCKOUT_UNTIL);

      return { error: null };
    } catch (error) {
      console.error('Error disabling PIN:', error);
      return { error: 'Failed to disable PIN lock' };
    }
  },

  /**
   * Verify a PIN against the stored hash
   * @param pin - The PIN to verify
   * @param userId - User ID for salting
   */
  async verifyPin(pin: PinCode, userId: string): Promise<{ success: boolean; error: string | null }> {
    try {
      // Check if currently locked out
      const lockoutUntil = await SecureStore.getItemAsync(KEYS.LOCKOUT_UNTIL);
      if (lockoutUntil) {
        const lockoutTime = parseInt(lockoutUntil, 10);
        if (Date.now() < lockoutTime) {
          return { success: false, error: 'Too many attempts. Please try again later.' };
        }
        // Lockout expired, clear it
        await SecureStore.deleteItemAsync(KEYS.LOCKOUT_UNTIL);
      }

      // Get stored hash
      const storedHash = await SecureStore.getItemAsync(KEYS.HASH);
      if (!storedHash) {
        return { success: false, error: 'PIN not set up' };
      }

      // Verify PIN
      const inputHash = await hashPin(pin, userId);
      if (inputHash === storedHash) {
        // PIN is correct - reset attempts
        await this.resetAttempts();
        return { success: true, error: null };
      }

      // PIN is incorrect - increment attempts
      await this.incrementAttempts();
      const attempts = await this.getRemainingAttempts();

      if (attempts <= 0) {
        return { success: false, error: 'Too many failed attempts. Please sign in again.' };
      }

      return { success: false, error: `Incorrect PIN. ${attempts} ${attempts === 1 ? 'attempt' : 'attempts'} remaining.` };
    } catch (error) {
      console.error('Error verifying PIN:', error);
      return { success: false, error: 'Failed to verify PIN' };
    }
  },

  /**
   * Change an existing PIN
   * @param oldPin - Current PIN for verification
   * @param newPin - New 4-digit PIN
   * @param userId - User ID for salting
   */
  async changePin(oldPin: PinCode, newPin: PinCode, userId: string): Promise<{ error: string | null }> {
    try {
      // First verify old PIN
      const verifyResult = await this.verifyPin(oldPin, userId);
      if (!verifyResult.success) {
        return { error: verifyResult.error || 'Current PIN is incorrect' };
      }

      // Validate new PIN format
      if (!/^\d{4}$/.test(newPin)) {
        return { error: 'New PIN must be 4 digits' };
      }

      // Generate new hash and store
      const hash = await hashPin(newPin, userId);
      await SecureStore.setItemAsync(KEYS.HASH, hash);
      await this.resetAttempts();

      return { error: null };
    } catch (error) {
      console.error('Error changing PIN:', error);
      return { error: 'Failed to change PIN' };
    }
  },

  /**
   * Get remaining attempts before lockout
   */
  async getRemainingAttempts(): Promise<number> {
    try {
      const attemptsStr = await SecureStore.getItemAsync(KEYS.ATTEMPTS);
      const attempts = attemptsStr ? parseInt(attemptsStr, 10) : 0;
      return Math.max(0, MAX_ATTEMPTS - attempts);
    } catch (error) {
      console.error('Error getting attempts:', error);
      return MAX_ATTEMPTS;
    }
  },

  /**
   * Reset failed attempts counter (called on successful PIN entry)
   */
  async resetAttempts(): Promise<void> {
    try {
      await SecureStore.setItemAsync(KEYS.ATTEMPTS, '0');
      await SecureStore.deleteItemAsync(KEYS.LOCKOUT_UNTIL);
    } catch (error) {
      console.error('Error resetting attempts:', error);
    }
  },

  /**
   * Increment failed attempts counter
   */
  async incrementAttempts(): Promise<void> {
    try {
      const attemptsStr = await SecureStore.getItemAsync(KEYS.ATTEMPTS);
      const attempts = attemptsStr ? parseInt(attemptsStr, 10) : 0;
      const newAttempts = attempts + 1;

      await SecureStore.setItemAsync(KEYS.ATTEMPTS, newAttempts.toString());

      // If max attempts reached, set lockout
      if (newAttempts >= MAX_ATTEMPTS) {
        // Lock out for 1 hour
        const lockoutUntil = Date.now() + 60 * 60 * 1000;
        await SecureStore.setItemAsync(KEYS.LOCKOUT_UNTIL, lockoutUntil.toString());
      }
    } catch (error) {
      console.error('Error incrementing attempts:', error);
    }
  },

  /**
   * Clear all PIN data (used on sign out or account deletion)
   */
  async clearPinData(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(KEYS.ENABLED);
      await SecureStore.deleteItemAsync(KEYS.HASH);
      await SecureStore.deleteItemAsync(KEYS.ATTEMPTS);
      await SecureStore.deleteItemAsync(KEYS.LOCKOUT_UNTIL);
    } catch (error) {
      console.error('Error clearing PIN data:', error);
    }
  },
};
