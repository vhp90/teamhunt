import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          username: string | null
          full_name: string | null
          avatar_url: string | null
          bio: string | null
          discord_username: string | null
          steam_id: string | null
          created_at: string
          updated_at: string
          display_name: string | null
          favorite_games: string[]
          skill_levels: Record<string, any>
          playstyle_preferences: string[]
          communication_preferences: string[]
          availability_timezone: string | null
          availability_hours: string[]
          availability_weekdays: boolean
          availability_weekends: boolean
          looking_for: string[]
          onboarding_completed: boolean
        }
        Insert: {
          id: string
          email?: string | null
          username?: string | null
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          discord_username?: string | null
          steam_id?: string | null
          created_at?: string
          updated_at?: string
          display_name?: string | null
          favorite_games?: string[]
          skill_levels?: Record<string, any>
          playstyle_preferences?: string[]
          communication_preferences?: string[]
          availability_timezone?: string | null
          availability_hours?: string[]
          availability_weekdays?: boolean
          availability_weekends?: boolean
          looking_for?: string[]
          onboarding_completed?: boolean
        }
        Update: {
          id?: string
          email?: string | null
          username?: string | null
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          discord_username?: string | null
          steam_id?: string | null
          created_at?: string
          updated_at?: string
          display_name?: string | null
          favorite_games?: string[]
          skill_levels?: Record<string, any>
          playstyle_preferences?: string[]
          communication_preferences?: string[]
          availability_timezone?: string | null
          availability_hours?: string[]
          availability_weekdays?: boolean
          availability_weekends?: boolean
          looking_for?: string[]
          onboarding_completed?: boolean
        }
      }
      games: {
        Row: {
          id: string
          name: string
          slug: string
          icon_url: string | null
          category: string
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          icon_url?: string | null
          category: string
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          icon_url?: string | null
          category?: string
          is_active?: boolean
          created_at?: string
        }
      }
      player_games: {
        Row: {
          id: string
          profile_id: string
          game_id: string
          skill_level: number
          hours_played: number | null
          rank: string | null
          preferred_roles: string[]
          is_main_game: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          profile_id: string
          game_id: string
          skill_level: number
          hours_played?: number | null
          rank?: string | null
          preferred_roles?: string[]
          is_main_game?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          profile_id?: string
          game_id?: string
          skill_level?: number
          hours_played?: number | null
          rank?: string | null
          preferred_roles?: string[]
          is_main_game?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      teams: {
        Row: {
          id: string
          name: string
          description: string | null
          game_id: string
          owner_id: string
          max_members: number
          current_members: number
          skill_level_min: number
          skill_level_max: number
          required_roles: string[]
          tags: string[]
          is_recruiting: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          game_id: string
          owner_id: string
          max_members?: number
          current_members?: number
          skill_level_min?: number
          skill_level_max?: number
          required_roles?: string[]
          tags?: string[]
          is_recruiting?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          game_id?: string
          owner_id?: string
          max_members?: number
          current_members?: number
          skill_level_min?: number
          skill_level_max?: number
          required_roles?: string[]
          tags?: string[]
          is_recruiting?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      team_members: {
        Row: {
          id: string
          team_id: string
          profile_id: string
          role: string
          joined_at: string
          is_active: boolean
        }
        Insert: {
          id?: string
          team_id: string
          profile_id: string
          role: string
          joined_at?: string
          is_active?: boolean
        }
        Update: {
          id?: string
          team_id?: string
          profile_id?: string
          role?: string
          joined_at?: string
          is_active?: boolean
        }
      }
      connection_requests: {
        Row: {
          id: string
          sender_id: string
          receiver_id: string
          request_type: string
          status: string
          team_id: string | null
          message: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          sender_id: string
          receiver_id: string
          request_type: string
          status?: string
          team_id?: string | null
          message?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          sender_id?: string
          receiver_id?: string
          request_type?: string
          status?: string
          team_id?: string | null
          message?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}