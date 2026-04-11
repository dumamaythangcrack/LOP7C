/**
 * ============================================
 * SUPABASE CLIENT CONFIGURATION
 * ============================================
 * 
 * IMPORTANT: This file uses environment variables
 * from Vercel deployment. NEVER hardcode API keys!
 * 
 * Environment Variables Required:
 * - VITE_SUPABASE_URL
 * - VITE_SUPABASE_ANON_KEY
 */

import { createClient } from '@supabase/supabase-js';

// Get environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Validate environment variables
const isConfigured = !!(supabaseUrl && supabaseAnonKey && 
  supabaseUrl !== 'your_supabase_url_here' && 
  supabaseAnonKey !== 'your_supabase_anon_key_here' &&
  supabaseUrl.startsWith('https://'));

if (!isConfigured) {
  console.warn('⚠️ Supabase not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
}

// Create Supabase client with generic types
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);

// Export config status
export const isSupabaseConfigured = isConfigured;

// ============================================
// DATABASE HELPER FUNCTIONS
// ============================================

/**
 * Check if Supabase connection is working
 */
export async function checkConnection(): Promise<boolean> {
  if (!isConfigured) return false;
  
  try {
    const { error } = await supabase.from('students').select('count', { count: 'exact', head: true });
    return !error;
  } catch {
    return false;
  }
}

/**
 * Initialize database tables if they don't exist
 * This is a helper function - actual tables should be created in Supabase Dashboard
 */
export async function initializeDatabase(): Promise<{ success: boolean; message: string }> {
  if (!isConfigured) {
    return { 
      success: false, 
      message: 'Chưa cấu hình Supabase. Vui lòng thêm VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY.' 
    };
  }
  
  try {
    const isConnected = await checkConnection();
    if (!isConnected) {
      return { 
        success: false, 
        message: 'Không thể kết nối đến Supabase. Vui lòng kiểm tra cấu hình.' 
      };
    }
    return { 
      success: true, 
      message: 'Kết nối Supabase thành công!' 
    };
  } catch (error) {
    return { 
      success: false, 
      message: `Lỗi: ${error instanceof Error ? error.message : 'Unknown error'}` 
    };
  }
}
