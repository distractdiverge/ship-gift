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
          id: string
          email: string
          phone: string | null
          phone_verified: boolean
          full_name: string | null
          handle: string | null
          avatar_url: string | null
          reputation_score: number
          roles: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          phone?: string | null
          phone_verified?: boolean
          full_name?: string | null
          handle?: string | null
          avatar_url?: string | null
          reputation_score?: number
          roles?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          phone?: string | null
          phone_verified?: boolean
          full_name?: string | null
          handle?: string | null
          avatar_url?: string | null
          reputation_score?: number
          roles?: string[]
          created_at?: string
          updated_at?: string
        }
      }
      addresses: {
        Row: {
          id: string
          user_id: string
          masked_token: string
          city: string
          state: string
          country: string
          zip_code: string
          is_default: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          masked_token: string
          city: string
          state: string
          country?: string
          zip_code: string
          is_default?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          masked_token?: string
          city?: string
          state?: string
          country?: string
          zip_code?: string
          is_default?: boolean
          created_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          icon: string | null
          parent_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          icon?: string | null
          parent_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          icon?: string | null
          parent_id?: string | null
          created_at?: string
        }
      }
      items: {
        Row: {
          id: string
          owner_id: string
          title: string
          description: string | null
          photos: string[]
          category_id: string | null
          condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor' | null
          weight_grams: number | null
          dimensions: string | null
          status: 'available' | 'claimed' | 'shipped' | 'delivered' | 'cancelled'
          is_bundle_eligible: boolean
          bundle_deadline: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          title: string
          description?: string | null
          photos?: string[]
          category_id?: string | null
          condition?: 'new' | 'like_new' | 'good' | 'fair' | 'poor' | null
          weight_grams?: number | null
          dimensions?: string | null
          status?: 'available' | 'claimed' | 'shipped' | 'delivered' | 'cancelled'
          is_bundle_eligible?: boolean
          bundle_deadline?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          owner_id?: string
          title?: string
          description?: string | null
          photos?: string[]
          category_id?: string | null
          condition?: 'new' | 'like_new' | 'good' | 'fair' | 'poor' | null
          weight_grams?: number | null
          dimensions?: string | null
          status?: 'available' | 'claimed' | 'shipped' | 'delivered' | 'cancelled'
          is_bundle_eligible?: boolean
          bundle_deadline?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      shipping_quotes: {
        Row: {
          id: string
          item_id: string
          carrier: string
          service: string
          cost_cents: number
          estimated_days: number | null
          label_type: string | null
          expires_at: string
          created_at: string
        }
        Insert: {
          id?: string
          item_id: string
          carrier: string
          service: string
          cost_cents: number
          estimated_days?: number | null
          label_type?: string | null
          expires_at: string
          created_at?: string
        }
        Update: {
          id?: string
          item_id?: string
          carrier?: string
          service?: string
          cost_cents?: number
          estimated_days?: number | null
          label_type?: string | null
          expires_at?: string
          created_at?: string
        }
      }
      shipments: {
        Row: {
          id: string
          item_id: string
          buyer_id: string
          quote_id: string | null
          tracking_number: string | null
          carrier: string | null
          service: string | null
          label_url: string | null
          status: 'pending' | 'label_created' | 'shipped' | 'in_transit' | 'delivered' | 'returned' | 'refunded'
          shipped_at: string | null
          delivered_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          item_id: string
          buyer_id: string
          quote_id?: string | null
          tracking_number?: string | null
          carrier?: string | null
          service?: string | null
          label_url?: string | null
          status?: 'pending' | 'label_created' | 'shipped' | 'in_transit' | 'delivered' | 'returned' | 'refunded'
          shipped_at?: string | null
          delivered_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          item_id?: string
          buyer_id?: string
          quote_id?: string | null
          tracking_number?: string | null
          carrier?: string | null
          service?: string | null
          label_url?: string | null
          status?: 'pending' | 'label_created' | 'shipped' | 'in_transit' | 'delivered' | 'returned' | 'refunded'
          shipped_at?: string | null
          delivered_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          shipment_id: string
          stripe_payment_intent_id: string
          amount_cents: number
          status: 'pending' | 'succeeded' | 'failed' | 'refunded'
          refunded_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          shipment_id: string
          stripe_payment_intent_id: string
          amount_cents: number
          status?: 'pending' | 'succeeded' | 'failed' | 'refunded'
          refunded_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          shipment_id?: string
          stripe_payment_intent_id?: string
          amount_cents?: number
          status?: 'pending' | 'succeeded' | 'failed' | 'refunded'
          refunded_at?: string | null
          created_at?: string
        }
      }
      flags: {
        Row: {
          id: string
          reporter_id: string
          target_type: 'user' | 'item' | 'shipment'
          target_id: string
          reason: string
          description: string | null
          status: 'pending' | 'resolved' | 'dismissed'
          created_at: string
        }
        Insert: {
          id?: string
          reporter_id: string
          target_type: 'user' | 'item' | 'shipment'
          target_id: string
          reason: string
          description?: string | null
          status?: 'pending' | 'resolved' | 'dismissed'
          created_at?: string
        }
        Update: {
          id?: string
          reporter_id?: string
          target_type?: 'user' | 'item' | 'shipment'
          target_id?: string
          reason?: string
          description?: string | null
          status?: 'pending' | 'resolved' | 'dismissed'
          created_at?: string
        }
      }
      tags: {
        Row: {
          id: string
          name: string
          category: string | null
          color: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          category?: string | null
          color?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          category?: string | null
          color?: string | null
          created_at?: string
        }
      }
      item_tags: {
        Row: {
          item_id: string
          tag_id: string
        }
        Insert: {
          item_id: string
          tag_id: string
        }
        Update: {
          item_id?: string
          tag_id?: string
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
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
