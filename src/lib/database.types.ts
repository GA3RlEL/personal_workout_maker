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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      exercises: {
        Row: {
          created_at: string
          equipment: Database["public"]["Enums"]["equipment_type"]
          id: string
          muscle_group: Database["public"]["Enums"]["muscle_group_type"]
          name: string
          notes: string | null
          user_id: string
          wger_id: number | null
        }
        Insert: {
          created_at?: string
          equipment?: Database["public"]["Enums"]["equipment_type"]
          id?: string
          muscle_group: Database["public"]["Enums"]["muscle_group_type"]
          name: string
          notes?: string | null
          user_id: string
          wger_id?: number | null
        }
        Update: {
          created_at?: string
          equipment?: Database["public"]["Enums"]["equipment_type"]
          id?: string
          muscle_group?: Database["public"]["Enums"]["muscle_group_type"]
          name?: string
          notes?: string | null
          user_id?: string
          wger_id?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          activity_level:
            | Database["public"]["Enums"]["activity_level_type"]
            | null
          age: number | null
          created_at: string
          first_name: string | null
          gender: Database["public"]["Enums"]["gender_type"] | null
          goal: Database["public"]["Enums"]["goal_type"] | null
          height_cm: number | null
          id: string
          last_name: string | null
          onboarding_completed: boolean
          updated_at: string
          weight_kg: number | null
        }
        Insert: {
          activity_level?:
            | Database["public"]["Enums"]["activity_level_type"]
            | null
          age?: number | null
          created_at?: string
          first_name?: string | null
          gender?: Database["public"]["Enums"]["gender_type"] | null
          goal?: Database["public"]["Enums"]["goal_type"] | null
          height_cm?: number | null
          id: string
          last_name?: string | null
          onboarding_completed?: boolean
          updated_at?: string
          weight_kg?: number | null
        }
        Update: {
          activity_level?:
            | Database["public"]["Enums"]["activity_level_type"]
            | null
          age?: number | null
          created_at?: string
          first_name?: string | null
          gender?: Database["public"]["Enums"]["gender_type"] | null
          goal?: Database["public"]["Enums"]["goal_type"] | null
          height_cm?: number | null
          id?: string
          last_name?: string | null
          onboarding_completed?: boolean
          updated_at?: string
          weight_kg?: number | null
        }
        Relationships: []
      }
      program_workouts: {
        Row: {
          created_at: string
          day_order: number
          id: string
          program_id: string
          template_id: string
        }
        Insert: {
          created_at?: string
          day_order?: number
          id?: string
          program_id: string
          template_id: string
        }
        Update: {
          created_at?: string
          day_order?: number
          id?: string
          program_id?: string
          template_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "program_workouts_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "program_workouts_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "workout_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      programs: {
        Row: {
          created_at: string
          days_per_week: number
          duration_weeks: number | null
          id: string
          is_active: boolean
          is_public: boolean
          name: string
          tag: Database["public"]["Enums"]["program_tag_type"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          days_per_week?: number
          duration_weeks?: number | null
          id?: string
          is_active?: boolean
          is_public?: boolean
          name: string
          tag?: Database["public"]["Enums"]["program_tag_type"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          days_per_week?: number
          duration_weeks?: number | null
          id?: string
          is_active?: boolean
          is_public?: boolean
          name?: string
          tag?: Database["public"]["Enums"]["program_tag_type"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      session_sets: {
        Row: {
          exercise_id: string
          id: string
          is_pr: boolean
          logged_at: string
          reps: number | null
          session_id: string
          set_number: number
          weight_kg: number | null
        }
        Insert: {
          exercise_id: string
          id?: string
          is_pr?: boolean
          logged_at?: string
          reps?: number | null
          session_id: string
          set_number?: number
          weight_kg?: number | null
        }
        Update: {
          exercise_id?: string
          id?: string
          is_pr?: boolean
          logged_at?: string
          reps?: number | null
          session_id?: string
          set_number?: number
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "session_sets_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_sets_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workout_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      template_exercises: {
        Row: {
          created_at: string
          exercise_id: string
          id: string
          order_index: number
          target_reps_max: number
          target_reps_min: number
          target_sets: number
          template_id: string
        }
        Insert: {
          created_at?: string
          exercise_id: string
          id?: string
          order_index?: number
          target_reps_max?: number
          target_reps_min?: number
          target_sets?: number
          template_id: string
        }
        Update: {
          created_at?: string
          exercise_id?: string
          id?: string
          order_index?: number
          target_reps_max?: number
          target_reps_min?: number
          target_sets?: number
          template_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "template_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "template_exercises_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "workout_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_sessions: {
        Row: {
          finished_at: string | null
          id: string
          name: string | null
          notes: string | null
          started_at: string
          template_id: string | null
          user_id: string
        }
        Insert: {
          finished_at?: string | null
          id?: string
          name?: string | null
          notes?: string | null
          started_at?: string
          template_id?: string | null
          user_id: string
        }
        Update: {
          finished_at?: string | null
          id?: string
          name?: string | null
          notes?: string | null
          started_at?: string
          template_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_sessions_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "workout_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_templates: {
        Row: {
          category: Database["public"]["Enums"]["workout_category_type"]
          created_at: string
          difficulty: Database["public"]["Enums"]["difficulty_type"]
          estimated_duration_min: number | null
          id: string
          is_public: boolean
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: Database["public"]["Enums"]["workout_category_type"]
          created_at?: string
          difficulty?: Database["public"]["Enums"]["difficulty_type"]
          estimated_duration_min?: number | null
          id?: string
          is_public?: boolean
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: Database["public"]["Enums"]["workout_category_type"]
          created_at?: string
          difficulty?: Database["public"]["Enums"]["difficulty_type"]
          estimated_duration_min?: number | null
          id?: string
          is_public?: boolean
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      activity_level_type: "sedentary" | "light" | "moderate" | "active"
      difficulty_type: "beginner" | "intermediate" | "advanced"
      equipment_type:
        | "barbell"
        | "dumbbell"
        | "cable"
        | "machine"
        | "bodyweight"
        | "other"
      gender_type: "male" | "female" | "other"
      goal_type: "lose" | "maintain" | "gain"
      muscle_group_type:
        | "chest"
        | "back"
        | "shoulders"
        | "biceps"
        | "triceps"
        | "legs"
        | "glutes"
        | "core"
        | "cardio"
        | "other"
      program_tag_type:
        | "hypertrophy"
        | "strength"
        | "endurance"
        | "weight_loss"
        | "maintenance"
        | "other"
      workout_category_type:
        | "push"
        | "pull"
        | "legs"
        | "upper"
        | "lower"
        | "full_body"
        | "cardio"
        | "other"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      activity_level_type: ["sedentary", "light", "moderate", "active"],
      difficulty_type: ["beginner", "intermediate", "advanced"],
      equipment_type: [
        "barbell",
        "dumbbell",
        "cable",
        "machine",
        "bodyweight",
        "other",
      ],
      gender_type: ["male", "female", "other"],
      goal_type: ["lose", "maintain", "gain"],
      muscle_group_type: [
        "chest",
        "back",
        "shoulders",
        "biceps",
        "triceps",
        "legs",
        "glutes",
        "core",
        "cardio",
        "other",
      ],
      program_tag_type: [
        "hypertrophy",
        "strength",
        "endurance",
        "weight_loss",
        "maintenance",
        "other",
      ],
      workout_category_type: [
        "push",
        "pull",
        "legs",
        "upper",
        "lower",
        "full_body",
        "cardio",
        "other",
      ],
    },
  },
} as const
