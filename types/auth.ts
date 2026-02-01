/**
 * Auth types for Smart Docs
 */

import { Session } from '@supabase/supabase-js';

export interface User {
  id: string;
  email: string;
}

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
}
