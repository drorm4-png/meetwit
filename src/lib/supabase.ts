import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

/**
 * Browser client for client-side operations
 * Use this in React components and client-side code
 */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

/**
 * Create a Supabase client for use in the browser
 * Useful when you need a fresh client instance
 */
export const createBrowserClient = () => {
  return createClient<Database>(supabaseUrl, supabaseAnonKey);
};

/**
 * Create a Supabase client for server-side operations
 * This should be used in Next.js API routes and server components
 * Accepts optional service role key for admin operations
 */
export const createServerClient = (serviceRoleKey?: string) => {
  const key = serviceRoleKey || supabaseAnonKey;
  return createClient<Database>(supabaseUrl, key);
};

export type { Database };
