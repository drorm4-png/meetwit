export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          display_name: string | null;
          avatar_url: string | null;
          bio: string | null;
          title: string | null;
          hourly_rate: number | null;
          currency: string;
          is_seller: boolean;
          rating_avg: number | null;
          rating_count: number;
          total_meetings: number;
          availability: Record<string, Array<{ start: string; end: string }>> | null;
          categories: string[] | null;
          social_links: Record<string, string> | null;
          stripe_account_id: string | null;
          stripe_onboarded: boolean;
          profile_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          title?: string | null;
          hourly_rate?: number | null;
          currency?: string;
          is_seller?: boolean;
          rating_avg?: number | null;
          rating_count?: number;
          total_meetings?: number;
          availability?: Record<string, Array<{ start: string; end: string }>> | null;
          categories?: string[] | null;
          social_links?: Record<string, string> | null;
          stripe_account_id?: string | null;
          stripe_onboarded?: boolean;
          profile_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          email?: string;
          full_name?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          title?: string | null;
          hourly_rate?: number | null;
          currency?: string;
          is_seller?: boolean;
          rating_avg?: number | null;
          rating_count?: number;
          total_meetings?: number;
          availability?: Record<string, Array<{ start: string; end: string }>> | null;
          categories?: string[] | null;
          social_links?: Record<string, string> | null;
          stripe_account_id?: string | null;
          stripe_onboarded?: boolean;
          profile_completed?: boolean;
          updated_at?: string;
        };
      };
      meetings: {
        Row: {
          id: string;
          buyer_id: string;
          seller_id: string;
          status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'disputed';
          scheduled_at: string;
          duration_minutes: number;
          price_total: number;
          platform_fee: number;
          seller_payout: number;
          stripe_payment_intent_id: string | null;
          meeting_link: string | null;
          notes: string | null;
          cancelled_by: string | null;
          cancel_reason: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          buyer_id: string;
          seller_id: string;
          status?: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'disputed';
          scheduled_at: string;
          duration_minutes: number;
          price_total: number;
          platform_fee: number;
          seller_payout: number;
          stripe_payment_intent_id?: string | null;
          meeting_link?: string | null;
          notes?: string | null;
          cancelled_by?: string | null;
          cancel_reason?: string | null;
        };
        Update: {
          status?: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'disputed';
          scheduled_at?: string;
          duration_minutes?: number;
          price_total?: number;
          platform_fee?: number;
          seller_payout?: number;
          stripe_payment_intent_id?: string | null;
          meeting_link?: string | null;
          notes?: string | null;
          cancelled_by?: string | null;
          cancel_reason?: string | null;
        };
      };
      ratings: {
        Row: {
          id: string;
          meeting_id: string;
          rater_id: string;
          rated_id: string;
          overall_score: number;
          punctuality_score: number | null;
          communication_score: number | null;
          value_score: number | null;
          comment: string | null;
          is_revealed: boolean;
          revealed_at: string | null;
          created_at: string;
        };
        Insert: {
          meeting_id: string;
          rater_id: string;
          rated_id: string;
          overall_score: number;
          punctuality_score?: number | null;
          communication_score?: number | null;
          value_score?: number | null;
          comment?: string | null;
          is_revealed?: boolean;
          revealed_at?: string | null;
        };
        Update: {
          overall_score?: number;
          punctuality_score?: number | null;
          communication_score?: number | null;
          value_score?: number | null;
          comment?: string | null;
          is_revealed?: boolean;
          revealed_at?: string | null;
        };
      };
      conversations: {
        Row: {
          id: string;
          meeting_id: string;
          buyer_id: string;
          seller_id: string;
          created_at: string;
        };
        Insert: {
          meeting_id: string;
          buyer_id: string;
          seller_id: string;
        };
        Update: {
          meeting_id?: string;
          buyer_id?: string;
          seller_id?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          conversation_id: string;
          sender_id: string;
          content: string;
          read_at?: string | null;
        };
        Update: {
          content?: string;
          read_at?: string | null;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: 'meeting_request' | 'meeting_confirmed' | 'meeting_cancelled' | 'meeting_completed' | 'rating_reminder' | 'payment_received' | 'payment_failed' | 'message_new' | 'profile_viewed' | 'dispute_opened' | 'dispute_resolved';
          title: string;
          message: string;
          action_url: string | null;
          read: boolean;
          created_at: string;
        };
        Insert: {
          user_id: string;
          type: 'meeting_request' | 'meeting_confirmed' | 'meeting_cancelled' | 'meeting_completed' | 'rating_reminder' | 'payment_received' | 'payment_failed' | 'message_new' | 'profile_viewed' | 'dispute_opened' | 'dispute_resolved';
          title: string;
          message: string;
          action_url?: string | null;
          read?: boolean;
        };
        Update: {
          type?: 'meeting_request' | 'meeting_confirmed' | 'meeting_cancelled' | 'meeting_completed' | 'rating_reminder' | 'payment_received' | 'payment_failed' | 'message_new' | 'profile_viewed' | 'dispute_opened' | 'dispute_resolved';
          title?: string;
          message?: string;
          action_url?: string | null;
          read?: boolean;
        };
      };
      payment_transactions: {
        Row: {
          id: string;
          meeting_id: string;
          payer_id: string;
          payee_id: string;
          amount: number;
          currency: string;
          platform_fee: number;
          status: 'pending' | 'held' | 'released' | 'refunded' | 'failed';
          stripe_payment_intent_id: string | null;
          stripe_transfer_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          meeting_id: string;
          payer_id: string;
          payee_id: string;
          amount: number;
          currency?: string;
          platform_fee: number;
          status?: 'pending' | 'held' | 'released' | 'refunded' | 'failed';
          stripe_payment_intent_id?: string | null;
          stripe_transfer_id?: string | null;
        };
        Update: {
          amount?: number;
          currency?: string;
          platform_fee?: number;
          status?: 'pending' | 'held' | 'released' | 'refunded' | 'failed';
          stripe_payment_intent_id?: string | null;
          stripe_transfer_id?: string | null;
        };
      };
    };
    Views: {};
    Functions: {
      reveal_ratings: {
        Args: { p_meeting_id: string };
        Returns: Array<{
          rating_id: string;
          revealed_at: string;
        }>;
      };
      calculate_seller_stats: {
        Args: { p_seller_id: string };
        Returns: Array<{
          seller_id: string;
          rating_avg: number | null;
          rating_count: number;
          total_meetings: number;
        }>;
      };
      create_notification: {
        Args: {
          p_user_id: string;
          p_type: 'meeting_request' | 'meeting_confirmed' | 'meeting_cancelled' | 'meeting_completed' | 'rating_reminder' | 'payment_received' | 'payment_failed' | 'message_new' | 'profile_viewed' | 'dispute_opened' | 'dispute_resolved';
          p_title: string;
          p_message: string;
          p_action_url?: string | null;
        };
        Returns: string;
      };
      mark_messages_as_read: {
        Args: { p_conversation_id: string; p_reader_id: string };
        Returns: number;
      };
      cancel_meeting: {
        Args: { p_meeting_id: string; p_cancelled_by: string; p_cancel_reason?: string | null };
        Returns: void;
      };
      get_unread_message_count: {
        Args: { p_user_id: string };
        Returns: number;
      };
      is_meeting_participant: {
        Args: { meeting_id: string; user_id: string };
        Returns: boolean;
      };
      is_conversation_participant: {
        Args: { conversation_id: string; user_id: string };
        Returns: boolean;
      };
    };
  };
};
