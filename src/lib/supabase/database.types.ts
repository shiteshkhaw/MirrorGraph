export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          daily_focus_stage: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          daily_focus_stage?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          display_name?: string | null;
          daily_focus_stage?: number;
          updated_at?: string;
        };
      };
      entries: {
        Row: {
          id: string;
          user_id: string;
          skill_id: string;
          situation: string | null;
          default_reaction: string | null;
          upgrade_move: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          skill_id: string;
          situation?: string | null;
          default_reaction?: string | null;
          upgrade_move?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          skill_id?: string;
          situation?: string | null;
          default_reaction?: string | null;
          upgrade_move?: string | null;
          updated_at?: string;
        };
      };
      drills: {
        Row: {
          id: string;
          user_id: string;
          lesson_id: string;
          attempted: boolean;
          was_insightful: boolean | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          lesson_id: string;
          attempted?: boolean;
          was_insightful?: boolean | null;
          created_at?: string;
        };
        Update: {
          attempted?: boolean;
          was_insightful?: boolean | null;
        };
      };
      circle_groups: {
        Row: {
          id: string;
          name: string;
          invite_code: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          invite_code: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          name?: string;
        };
      };
      circle_members: {
        Row: {
          group_id: string;
          user_id: string;
          display_name: string | null;
          joined_at: string;
        };
        Insert: {
          group_id: string;
          user_id: string;
          display_name?: string | null;
          joined_at?: string;
        };
        Update: {
          display_name?: string | null;
        };
      };
      circle_posts: {
        Row: {
          id: string;
          user_id: string;
          lesson_id: string | null;
          takeaway: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          lesson_id?: string | null;
          takeaway: string;
          created_at?: string;
        };
        Update: {
          lesson_id?: string | null;
          takeaway?: string;
        };
      };
      coach_logs: {
        Row: {
          id: string;
          user_id: string;
          lesson_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          lesson_id: string;
          created_at?: string;
        };
        Update: never;
      };
    };
    Functions: {
      is_circle_member: {
        Args: { p_group_id: string };
        Returns: boolean;
      };
      shares_circle_with: {
        Args: { p_other_user_id: string };
        Returns: boolean;
      };
      join_circle_by_code: {
        Args: { p_invite_code: string };
        Returns: { group_id: string; group_name: string }[];
      };
    };
  };
}
