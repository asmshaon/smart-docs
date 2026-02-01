/**
 * App configuration constants
 * Environment variables are loaded from .env file
 * Copy .env.example to .env and fill in your values
 *
 * NOTE: Files are stored locally on device, NOT in Supabase Storage
 * Supabase is used only for metadata and authentication
 */

export const APP_CONFIG = {
  // Supabase Configuration (metadata + auth only)
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',

  // Local Storage Configuration
  documentsDirectoryName: 'documents',

  // App settings
  appVersion: '1.0.0',
  appName: 'Smart Docs',
} as const;

// Document categories
export const DOCUMENT_CATEGORIES = [
  { name: 'Passport', icon: '🛂' },
  { name: 'Birth Certificate', icon: '👶' },
  { name: 'Educational', icon: '🎓' },
  { name: 'Land Documents', icon: '🏠' },
  { name: 'Official Papers', icon: '📄' },
  { name: 'Medical', icon: '🏥' },
  { name: 'Insurance', icon: '🛡️' },
  { name: 'Other', icon: '📁' },
] as const;

/**
 * Check if Supabase is properly configured
 */
export function isSupabaseConfigured(): boolean {
  return !!(
    APP_CONFIG.supabaseUrl &&
    APP_CONFIG.supabaseAnonKey
  );
}
