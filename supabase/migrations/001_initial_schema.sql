-- MeetWite Initial Schema
-- Comprehensive database setup for peer-to-peer meeting marketplace

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- ENUMS
-- ============================================================================

CREATE TYPE meeting_status AS ENUM (
  'pending',      -- Awaiting confirmation from seller
  'confirmed',    -- Scheduled and confirmed
  'completed',    -- Meeting occurred
  'cancelled',    -- Cancelled before meeting
  'disputed'      -- Under dispute
);

CREATE TYPE notification_type AS ENUM (
  'meeting_request',
  'meeting_confirmed',
  'meeting_cancelled',
  'meeting_completed',
  'rating_reminder',
  'payment_received',
  'payment_failed',
  'message_new',
  'profile_viewed',
  'dispute_opened',
  'dispute_resolved'
);

CREATE TYPE payment_status AS ENUM (
  'pending',      -- Awaiting payment processing
  'held',         -- Payment received, held until meeting
  'released',     -- Released to seller after meeting
  'refunded',     -- Refunded to buyer
  'failed'        -- Payment failed
);

-- ============================================================================
-- PROFILES (extends Supabase auth.users)
-- ============================================================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,

  -- Professional information
  title TEXT,                          -- Job title / expertise area
  hourly_rate DECIMAL(10, 2),          -- Price per hour
  currency TEXT NOT NULL DEFAULT 'ILS',
  is_seller BOOLEAN NOT NULL DEFAULT false,

  -- Rating information (denormalized for performance)
  rating_avg DECIMAL(3, 2),            -- 0-5 average rating
  rating_count INTEGER DEFAULT 0,
  total_meetings INTEGER DEFAULT 0,

  -- Availability and preferences
  availability JSONB,                  -- { "monday": [{ "start": "09:00", "end": "17:00" }], ... }
  categories TEXT[],                   -- Tags like ['startup advice', 'legal', 'marketing']
  social_links JSONB,                  -- { "linkedin": "...", "twitter": "..." }

  -- Stripe integration
  stripe_account_id TEXT,
  stripe_onboarded BOOLEAN DEFAULT false,

  -- Profile completion tracking
  profile_completed BOOLEAN DEFAULT false,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  CONSTRAINT valid_rating CHECK (rating_avg IS NULL OR (rating_avg >= 0 AND rating_avg <= 5)),
  CONSTRAINT positive_hourly_rate CHECK (hourly_rate IS NULL OR hourly_rate > 0),
  CONSTRAINT positive_rating_count CHECK (rating_count >= 0),
  CONSTRAINT positive_meetings CHECK (total_meetings >= 0)
);

CREATE INDEX idx_profiles_is_seller ON profiles(is_seller);
CREATE INDEX idx_profiles_categories ON profiles USING GIN(categories);
CREATE INDEX idx_profiles_rating_avg ON profiles(rating_avg DESC);
CREATE INDEX idx_profiles_created_at ON profiles(created_at DESC);

-- ============================================================================
-- MEETINGS
-- ============================================================================

CREATE TABLE meetings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  buyer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  status meeting_status NOT NULL DEFAULT 'pending',
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL,

  -- Pricing
  price_total DECIMAL(10, 2) NOT NULL,
  platform_fee DECIMAL(10, 2) NOT NULL,
  seller_payout DECIMAL(10, 2) NOT NULL,

  -- Stripe payment tracking
  stripe_payment_intent_id TEXT UNIQUE,

  -- Meeting details
  meeting_link TEXT,                   -- Video call link (Zoom, Google Meet, etc.)
  notes TEXT,                          -- Meeting description / agenda

  -- Cancellation tracking
  cancelled_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  cancel_reason TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  CONSTRAINT different_parties CHECK (buyer_id != seller_id),
  CONSTRAINT positive_duration CHECK (duration_minutes > 0),
  CONSTRAINT valid_pricing CHECK (price_total > 0 AND platform_fee >= 0 AND seller_payout > 0)
);

CREATE INDEX idx_meetings_buyer_id ON meetings(buyer_id);
CREATE INDEX idx_meetings_seller_id ON meetings(seller_id);
CREATE INDEX idx_meetings_status ON meetings(status);
CREATE INDEX idx_meetings_scheduled_at ON meetings(scheduled_at);
CREATE INDEX idx_meetings_created_at ON meetings(created_at DESC);
CREATE INDEX idx_meetings_payment_intent ON meetings(stripe_payment_intent_id);

-- ============================================================================
-- RATINGS (Blind Window System)
-- ============================================================================
-- Both parties rate each other after meeting in a "blind window"
-- Ratings are revealed either:
-- 1. After both parties have rated
-- 2. After 7 days have passed

CREATE TABLE ratings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meeting_id UUID NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  rater_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  rated_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Scores (1-5 star scale)
  overall_score INTEGER NOT NULL,
  punctuality_score INTEGER,
  communication_score INTEGER,
  value_score INTEGER,

  comment TEXT,

  -- Reveal status
  is_revealed BOOLEAN DEFAULT false,
  revealed_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT now(),

  CONSTRAINT valid_overall_score CHECK (overall_score >= 1 AND overall_score <= 5),
  CONSTRAINT valid_punctuality_score CHECK (punctuality_score IS NULL OR (punctuality_score >= 1 AND punctuality_score <= 5)),
  CONSTRAINT valid_communication_score CHECK (communication_score IS NULL OR (communication_score >= 1 AND communication_score <= 5)),
  CONSTRAINT valid_value_score CHECK (value_score IS NULL OR (value_score >= 1 AND value_score <= 5)),
  CONSTRAINT different_parties_rating CHECK (rater_id != rated_id),
  CONSTRAINT one_rating_per_direction CHECK (NOT EXISTS (
    SELECT 1 FROM ratings r2
    WHERE r2.meeting_id = ratings.meeting_id
    AND r2.rater_id = ratings.rater_id
    AND r2.rated_id = ratings.rated_id
    AND r2.id != ratings.id
  ))
);

CREATE INDEX idx_ratings_meeting_id ON ratings(meeting_id);
CREATE INDEX idx_ratings_rater_id ON ratings(rater_id);
CREATE INDEX idx_ratings_rated_id ON ratings(rated_id);
CREATE INDEX idx_ratings_is_revealed ON ratings(is_revealed);
CREATE UNIQUE INDEX idx_ratings_unique_direction ON ratings(meeting_id, rater_id, rated_id);

-- ============================================================================
-- CONVERSATIONS (Chat after payment)
-- ============================================================================

CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meeting_id UUID NOT NULL UNIQUE REFERENCES meetings(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_conversations_buyer_id ON conversations(buyer_id);
CREATE INDEX idx_conversations_seller_id ON conversations(seller_id);
CREATE INDEX idx_conversations_created_at ON conversations(created_at DESC);

-- ============================================================================
-- MESSAGES
-- ============================================================================

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  content TEXT NOT NULL,
  read_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT now(),

  CONSTRAINT non_empty_content CHECK (length(trim(content)) > 0)
);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX idx_messages_read_at ON messages(read_at) WHERE read_at IS NULL;

-- ============================================================================
-- NOTIFICATIONS
-- ============================================================================

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  type notification_type NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  action_url TEXT,

  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read) WHERE NOT read;
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- ============================================================================
-- PAYMENT TRANSACTIONS
-- ============================================================================

CREATE TABLE payment_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meeting_id UUID NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  payer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  payee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  amount DECIMAL(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'ILS',
  platform_fee DECIMAL(10, 2) NOT NULL,

  status payment_status NOT NULL DEFAULT 'pending',

  -- Stripe tracking
  stripe_payment_intent_id TEXT,
  stripe_transfer_id TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  CONSTRAINT different_parties_payment CHECK (payer_id != payee_id),
  CONSTRAINT positive_amount CHECK (amount > 0),
  CONSTRAINT positive_fee CHECK (platform_fee >= 0)
);

CREATE INDEX idx_payment_meeting_id ON payment_transactions(meeting_id);
CREATE INDEX idx_payment_payer_id ON payment_transactions(payer_id);
CREATE INDEX idx_payment_payee_id ON payment_transactions(payee_id);
CREATE INDEX idx_payment_status ON payment_transactions(status);
CREATE INDEX idx_payment_created_at ON payment_transactions(created_at DESC);
CREATE INDEX idx_payment_stripe_intent ON payment_transactions(stripe_payment_intent_id);

-- ============================================================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_meetings_updated_at BEFORE UPDATE ON meetings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payment_transactions_updated_at BEFORE UPDATE ON payment_transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE profiles IS 'User profiles extending Supabase auth.users. Tracks seller information, ratings, and professional details.';
COMMENT ON TABLE meetings IS 'Core meeting/transaction record. Tracks buyer-seller meetings with pricing, status, and Stripe integration.';
COMMENT ON TABLE ratings IS 'Peer ratings with blind window reveal system. Reveals when both parties rate or 7 days pass.';
COMMENT ON TABLE conversations IS 'Chat conversations created after payment is completed. One conversation per meeting.';
COMMENT ON TABLE messages IS 'Messages within conversations. Only accessible to meeting participants.';
COMMENT ON TABLE notifications IS 'User notifications for meeting updates, payments, and system events.';
COMMENT ON TABLE payment_transactions IS 'Payment record linking to Stripe for financial tracking and reconciliation.';
