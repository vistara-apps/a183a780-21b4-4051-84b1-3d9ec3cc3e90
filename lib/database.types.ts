export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          user_id: string
          farcaster_id: string
          display_name: string
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id?: string
          farcaster_id: string
          display_name: string
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          farcaster_id?: string
          display_name?: string
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      feedback: {
        Row: {
          feedback_id: string
          user_id: string
          cast_hash: string | null
          title: string
          description: string
          proposed_solution: string
          impact: string
          upvotes: number
          created_at: string
          updated_at: string
        }
        Insert: {
          feedback_id?: string
          user_id: string
          cast_hash?: string | null
          title: string
          description: string
          proposed_solution: string
          impact: string
          upvotes?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          feedback_id?: string
          user_id?: string
          cast_hash?: string | null
          title?: string
          description?: string
          proposed_solution?: string
          impact?: string
          upvotes?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          }
        ]
      }
      votes: {
        Row: {
          vote_id: string
          feedback_id: string
          user_id: string
          created_at: string
        }
        Insert: {
          vote_id?: string
          feedback_id: string
          user_id: string
          created_at?: string
        }
        Update: {
          vote_id?: string
          feedback_id?: string
          user_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "votes_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "feedback"
            referencedColumns: ["feedback_id"]
          },
          {
            foreignKeyName: "votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          }
        ]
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
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
