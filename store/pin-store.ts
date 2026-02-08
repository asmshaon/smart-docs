/**
 * PIN Store - Zustand store for PIN state management
 */

import { create } from 'zustand';
import { pinService } from '@/lib/services/pin-service';
import type { PinCode, PinState } from '@/types/pin';

interface PinStore extends PinState {
  // Actions
  checkPinStatus: () => Promise<void>;
  verifyPin: (pin: string, userId: string) => Promise<{ success: boolean; error: string | null }>;
  enablePin: (pin: string, userId: string) => Promise<{ error: string | null }>;
  disablePin: () => Promise<{ error: string | null }>;
  changePin: (oldPin: string, newPin: string, userId: string) => Promise<{ error: string | null }>;
  resetVerification: () => void;
  clearAttempts: () => Promise<void>;
}

export const usePinStore = create<PinStore>((set) => ({
  isEnabled: false,
  isVerified: false,
  remainingAttempts: 5,
  lockoutUntil: null,

  /**
   * Check if PIN is enabled and get remaining attempts
   */
  checkPinStatus: async () => {
    const isEnabled = await pinService.isPinEnabled();
    const remainingAttempts = await pinService.getRemainingAttempts();

    set({
      isEnabled,
      remainingAttempts,
    });
  },

  /**
   * Verify a PIN
   */
  verifyPin: async (pin: string, userId: string) => {
    const result = await pinService.verifyPin(pin as PinCode, userId);

    if (result.success) {
      set({ isVerified: true, remainingAttempts: 5 });
    } else {
      set({ remainingAttempts: await pinService.getRemainingAttempts() });
    }

    return result;
  },

  /**
   * Enable PIN lock
   */
  enablePin: async (pin: string, userId: string) => {
    const result = await pinService.enablePin(pin as PinCode, userId);

    if (result.error === null) {
      await pinService.isPinEnabled(); // Refresh status
      set({ isEnabled: true, isVerified: true });
    }

    return result;
  },

  /**
   * Disable PIN lock
   */
  disablePin: async () => {
    const result = await pinService.disablePin();

    if (result.error === null) {
      set({ isEnabled: false, isVerified: false });
    }

    return result;
  },

  /**
   * Change existing PIN
   */
  changePin: async (oldPin: string, newPin: string, userId: string) => {
    return await pinService.changePin(oldPin as PinCode, newPin as PinCode, userId);
  },

  /**
   * Reset PIN verification state (called on sign out)
   */
  resetVerification: () => {
    set({ isVerified: false });
  },

  /**
   * Clear failed attempts
   */
  clearAttempts: async () => {
    await pinService.resetAttempts();
    set({ remainingAttempts: 5, lockoutUntil: null });
  },
}));
