/**
 * Cryptographic utilities for hashing and security
 */

import * as Crypto from 'expo-crypto';

/**
 * Generate a SHA-256 hash of the input string
 *
 * @param input - The string to hash
 * @returns Promise<string> - The hexadecimal hash string
 */
export async function sha256(input: string): Promise<string> {
  // Use expo-crypto for SHA-256 hashing
  const digest = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    input
  );

  return digest;
}

/**
 * Generate a salted hash for PIN storage
 *
 * @param pin - The PIN to hash
 * @param salt - The salt value (typically user_id)
 * @returns Promise<string> - The salted hash
 */
export async function hashPin(pin: string, salt: string): Promise<string> {
  return sha256(`${pin}${salt}`);
}
