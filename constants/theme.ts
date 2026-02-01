/**
 * Airbnb-inspired theme for Smart Docs
 * Primary color: #FF385C (Airbnb's signature red/pink)
 */

import { Platform } from 'react-native';

// Airbnb brand colors
const airbnbPrimary = '#FF385C'; // Airbnb's signature red/pink
const airbnbRose = '#FF385C';
const airbnbPink = '#FF6A8A';
const airbnbDark = '#222222';
const airbnbGray = '#717171';
const airbnbLightGray = '#DDDDDD';

export const Colors = {
  light: {
    text: '#222222',
    textSecondary: '#717171',
    background: '#FFFFFF',
    card: '#F7F7F7',
    border: '#DDDDDD',
    tint: airbnbPrimary,
    primary: airbnbPrimary,
    icon: '#717171',
    tabIconDefault: '#B0B0B0',
    tabIconSelected: airbnbPrimary,
    // Airbnb-specific colors
    rose: airbnbRose,
    pink: airbnbPink,
    success: '#00A699',
    warning: '#FFB400',
    error: '#FF385C',
  },
  dark: {
    text: '#FFFFFF',
    textSecondary: '#B0B0B0',
    background: '#1A1A1A',
    card: '#2A2A2A',
    border: '#333333',
    tint: airbnbPrimary,
    primary: airbnbPrimary,
    icon: '#B0B0B0',
    tabIconDefault: '#717171',
    tabIconSelected: airbnbPrimary,
    // Airbnb-specific colors
    rose: airbnbRose,
    pink: airbnbPink,
    success: '#00A699',
    warning: '#FFB400',
    error: '#FF385C',
  },
};

// Export app theme for direct use
export const AppTheme = {
  colors: {
    primary: '#FF385C',
    rose: '#FF385C',
    pink: '#FF6A8A',
    dark: '#222222',
    gray: '#717171',
    lightGray: '#DDDDDD',
    success: '#00A699',
    warning: '#FFB400',
    background: '#FFFFFF',
    card: '#F7F7F7',
  },
  // Future: Add spacing, fontSize, borderRadius, etc.
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
