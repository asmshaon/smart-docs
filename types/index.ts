/**
 * Central type exports for Smart Docs
 */

export * from './document';
export * from './auth';
export * from './pin';

export interface AppError {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: AppError;
}

// UI State types
export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}
