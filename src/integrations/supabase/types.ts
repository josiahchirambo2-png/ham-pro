export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      aftergrad_workspaces: {
        Row: {
          user_id: string
          workspace: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          user_id: string
          workspace?: NonNullable<Json>
        }
        Update: {
          user_id?: string
          workspace?: NonNullable<Json>
        }
        Relationships: []
      }
      group_members: {
        Row: {
          added_by: string | null
          created_at: string
          group_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          created_at?: string
          group_id: string
          id?: string
          user_id: string
        }
        Update: {
          added_by?: string | null
          created_at?: string
          group_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "study_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_messages: {
        Row: {
          content: string
          created_at: string
          edited_at: string | null
          encrypted: boolean
          group_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          edited_at?: string | null
          encrypted?: boolean
          group_id: string
          id?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          edited_at?: string | null
          encrypted?: boolean
          group_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_messages_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "study_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_secrets: {
        Row: {
          created_at: string
          group_id: string
          password_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          password_hash: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          group_id?: string
          password_hash?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_secrets_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: true
            referencedRelation: "study_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      identifications: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          notes: string | null
          title: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          notes?: string | null
          title?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          notes?: string | null
          title?: string | null
          user_id?: string
        }
        Relationships: []
      }
      lesson_board_events: {
        Row: {
          created_at: string
          group_id: string
          id: string
          payload: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          payload: string
          user_id: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          payload?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_board_events_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "study_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      notes: {
        Row: {
          content: string
          created_at: string
          id: string
          level: string | null
          source: string | null
          subject: string | null
          syllabus: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          level?: string | null
          source?: string | null
          subject?: string | null
          syllabus?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          level?: string | null
          source?: string | null
          subject?: string | null
          syllabus?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_submissions: {
        Row: {
          amount_usd: number
          id: string
          note: string | null
          sender_name: string | null
          sender_phone: string | null
          status: string
          submitted_at: string
          txn_reference: string | null
          user_id: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount_usd?: number
          id?: string
          note?: string | null
          sender_name?: string | null
          sender_phone?: string | null
          status?: string
          submitted_at?: string
          txn_reference?: string | null
          user_id: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          amount_usd?: number
          id?: string
          note?: string | null
          sender_name?: string | null
          sender_phone?: string | null
          status?: string
          submitted_at?: string
          txn_reference?: string | null
          user_id?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age: number | null
          avatar_url: string | null
          bio: string | null
          created_at: string
          degree: string | null
          display_name: string | null
          education_level: string | null
          id: string
          notifications_enabled: boolean
          onboarded_at: string | null
          preferred_language: string | null
          quiet_hours_end: string | null
          quiet_hours_start: string | null
          referral_source: string | null
          syllabus: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          degree?: string | null
          display_name?: string | null
          education_level?: string | null
          id: string
          notifications_enabled?: boolean
          onboarded_at?: string | null
          preferred_language?: string | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          referral_source?: string | null
          syllabus?: string | null
          updated_at?: string
        }
        Update: {
          age?: number | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          degree?: string | null
          display_name?: string | null
          education_level?: string | null
          id?: string
          notifications_enabled?: boolean
          onboarded_at?: string | null
          preferred_language?: string | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          referral_source?: string | null
          syllabus?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      research_notes: {
        Row: {
          content: string | null
          created_at: string
          id: string
          title: string
          topic: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          id?: string
          title: string
          topic: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string
          id?: string
          title?: string
          topic?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      study_groups: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          invite_token: string
          is_private: boolean
          name: string
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          invite_token?: string
          is_private?: boolean
          name: string
          subject?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          invite_token?: string
          is_private?: boolean
          name?: string
          subject?: string | null
        }
        Relationships: []
      }
      study_schedule: {
        Row: {
          created_at: string
          day_of_week: number
          duration_minutes: number
          id: string
          notify: boolean
          subject: string
          time_of_day: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_of_week: number
          duration_minutes?: number
          id?: string
          notify?: boolean
          subject: string
          time_of_day: string
          user_id: string
        }
        Update: {
          created_at?: string
          day_of_week?: number
          duration_minutes?: number
          id?: string
          notify?: boolean
          subject?: string
          time_of_day?: string
          user_id?: string
        }
        Relationships: []
      }
      study_sessions: {
        Row: {
          ended_at: string
          id: string
          quiz_score: number | null
          quiz_total: number | null
          seconds_spent: number
          subject: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ended_at?: string
          id?: string
          quiz_score?: number | null
          quiz_total?: number | null
          seconds_spent?: number
          subject: string
          user_id: string
        }
        Update: {
          ended_at?: string
          id?: string
          quiz_score?: number | null
          quiz_total?: number | null
          seconds_spent?: number
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          admin_bypass: boolean
          created_at: string
          current_period_end: string | null
          status: string
          trial_ends_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_bypass?: boolean
          created_at?: string
          current_period_end?: string | null
          status?: string
          trial_ends_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_bypass?: boolean
          created_at?: string
          current_period_end?: string | null
          status?: string
          trial_ends_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      test_attempts: {
        Row: {
          created_at: string
          id: string
          level: string | null
          score: number
          subject: string
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          level?: string | null
          score: number
          subject: string
          total: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          level?: string | null
          score?: number
          subject?: string
          total?: number
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_group: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      find_user_by_display_name: {
        Args: { _display_name: string }
        Returns: {
          id: string
        }[]
      }
      get_group_by_invite: {
        Args: { _token: string }
        Returns: {
          description: string
          id: string
          is_private: boolean
          name: string
          requires_password: boolean
          subject: string
        }[]
      }
      group_has_password: { Args: { _group_id: string }; Returns: boolean }
      group_member_names: {
        Args: { _group_id: string }
        Returns: {
          display_name: string
          id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_group_member: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      join_group_by_invite: {
        Args: { _password?: string; _token: string }
        Returns: string
      }
      reject_payment: { Args: { _payment_id: string }; Returns: undefined }
      set_group_password: {
        Args: { _group_id: string; _password: string }
        Returns: undefined
      }
      verify_group_key: {
        Args: { _group_id: string; _password: string }
        Returns: boolean
      }
      verify_payment: {
        Args: { _months?: number; _payment_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
