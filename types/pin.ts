/**
 * PIN feature type definitions
 */

export type PinDigit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';

export type PinCode = `${PinDigit}${PinDigit}${PinDigit}${PinDigit}`;

export interface PinConfig {
  enabled: boolean;
  hash: string | null;
  attempts: number;
  lockoutUntil: number | null;
}

export interface PinState {
  isEnabled: boolean;
  isVerified: boolean;
  remainingAttempts: number;
  lockoutUntil: number | null;
}

export interface PinService {
  isPinEnabled(): Promise<boolean>;
  enablePin(pin: PinCode, userId: string): Promise<{ error: string | null }>;
  disablePin(): Promise<{ error: string | null }>;
  verifyPin(pin: PinCode, userId: string): Promise<{ success: boolean; error: string | null }>;
  changePin(oldPin: PinCode, newPin: PinCode, userId: string): Promise<{ error: string | null }>;
  getRemainingAttempts(): Promise<number>;
  resetAttempts(): Promise<void>;
  incrementAttempts(): Promise<void>;
  clearPinData(): Promise<void>;
}
