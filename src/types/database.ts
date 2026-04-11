/**
 * ============================================
 * SUPABASE DATABASE TYPES
 * ============================================
 * 
 * These types define the structure of your Supabase database tables
 */

export interface Database {
  public: {
    Tables: {
      students: {
        Row: {
          id: string;
          name: string;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          avatar_url?: string | null;
          created_at?: string;
        };
      };
      violations: {
        Row: {
          id: string;
          student_id: string;
          week: number;
          day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'in_week';
          type: 'normal' | 'in_week';
          content: string;
          severity: 'light' | 'medium' | 'heavy';
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          week: number;
          day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'in_week';
          type: 'normal' | 'in_week';
          content: string;
          severity: 'light' | 'medium' | 'heavy';
          created_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          week?: number;
          day?: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'in_week';
          type?: 'normal' | 'in_week';
          content?: string;
          severity?: 'light' | 'medium' | 'heavy';
          created_at?: string;
        };
      };
      cleaning_schedule: {
        Row: {
          id: string;
          day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'other';
          session: 'morning' | 'afternoon' | 'other';
          student_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'other';
          session: 'morning' | 'afternoon' | 'other';
          student_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          day?: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'other';
          session?: 'morning' | 'afternoon' | 'other';
          student_id?: string;
          created_at?: string;
        };
      };
    };
  };
}
