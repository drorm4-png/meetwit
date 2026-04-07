-- MeetWite Row Level Security (RLS) Policies
-- Implement fine-grained access control for all tables

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- PROFILES
-- ============================================================================
-- Policy: Anyone can read public profiles
-- Policy: Only the user can update their own profile

CREATE POLICY "profiles_select_public" ON profiles
  FOR SELECT
  USING (true);

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own" ON profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_delete_own" ON profiles
  FOR DELETE
  USING (auth.uid() = id);

-- ============================================================================
-- MEETINGS
-- ============================================================================
-- Policy: Participants can read their own meetings
-- Policy: Buyers can create meetings
-- Policy: Participants can update their own meetings (for status, cancellation)

CREATE POLICY "meetings_select_own" ON meetings
  FOR SELECT
  USING (
    auth.uid() = buyer_id OR
    auth.uid() = seller_id
  );

CREATE POLICY "meetings_insert_buyer" ON meetings
  FOR INSERT
  WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "meetings_update_participants" ON meetings
  FOR UPDATE
  USING (
    auth.uid() = buyer_id OR
    auth.uid() = seller_id
  );

-- ============================================================================
-- RATINGS
-- ============================================================================
-- Policy: Users can read their own ratings (revealed or not)
-- Policy: Users can read ratings made about them if revealed
-- Policy: Users can insert ratings for meetings they participated in
-- Policy: Users cannot update/delete their own ratings (immutable)

CREATE POLICY "ratings_select_own_ratings_made" ON ratings
  FOR SELECT
  USING (auth.uid() = rater_id);

CREATE POLICY "ratings_select_ratings_received_if_revealed" ON ratings
  FOR SELECT
  USING (
    auth.uid() = rated_id AND is_revealed = true
  );

CREATE POLICY "ratings_select_revealed_by_anyone" ON ratings
  FOR SELECT
  USING (is_revealed = true);

CREATE POLICY "ratings_insert_meeting_participant" ON ratings
  FOR INSERT
  WITH CHECK (
    auth.uid() = rater_id AND
    EXISTS (
      SELECT 1 FROM meetings
      WHERE meetings.id = ratings.meeting_id
      AND (meetings.buyer_id = auth.uid() OR meetings.seller_id = auth.uid())
    )
  );

-- ============================================================================
-- CONVERSATIONS
-- ============================================================================
-- Policy: Only meeting participants can read conversations
-- Policy: Only meeting participants can insert messages (via messages table)
-- Policy: System auto-creates conversations after payment (no direct insert needed)

CREATE POLICY "conversations_select_participants" ON conversations
  FOR SELECT
  USING (
    auth.uid() = buyer_id OR
    auth.uid() = seller_id
  );

-- ============================================================================
-- MESSAGES
-- ============================================================================
-- Policy: Only conversation participants can read messages
-- Policy: Users can only send their own messages
-- Policy: Messages are immutable (no update/delete)

CREATE POLICY "messages_select_conversation_participants" ON messages
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversations
      WHERE conversations.id = messages.conversation_id
      AND (conversations.buyer_id = auth.uid() OR conversations.seller_id = auth.uid())
    )
  );

CREATE POLICY "messages_insert_own_message" ON messages
  FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM conversations
      WHERE conversations.id = messages.conversation_id
      AND (conversations.buyer_id = auth.uid() OR conversations.seller_id = auth.uid())
    )
  );

-- ============================================================================
-- NOTIFICATIONS
-- ============================================================================
-- Policy: Users can only read their own notifications
-- Policy: System creates notifications (backend only, no direct insert via client)
-- Policy: Users can update read status of their notifications

CREATE POLICY "notifications_select_own" ON notifications
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "notifications_update_own" ON notifications
  FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================================================================
-- PAYMENT TRANSACTIONS
-- ============================================================================
-- Policy: Participants can read their payment transactions
-- Policy: System creates payments (backend only, no direct insert via client)
-- Policy: Users cannot modify payment records (immutable for audit trail)

CREATE POLICY "payment_transactions_select_participants" ON payment_transactions
  FOR SELECT
  USING (
    auth.uid() = payer_id OR
    auth.uid() = payee_id
  );

-- ============================================================================
-- HELPER FUNCTION: Check if user is meeting participant
-- ============================================================================

CREATE OR REPLACE FUNCTION is_meeting_participant(meeting_id UUID, user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM meetings
    WHERE meetings.id = is_meeting_participant.meeting_id
    AND (meetings.buyer_id = is_meeting_participant.user_id OR meetings.seller_id = is_meeting_participant.user_id)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- HELPER FUNCTION: Check if user is conversation participant
-- ============================================================================

CREATE OR REPLACE FUNCTION is_conversation_participant(conversation_id UUID, user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM conversations
    WHERE conversations.id = is_conversation_participant.conversation_id
    AND (conversations.buyer_id = is_conversation_participant.user_id OR conversations.seller_id = is_conversation_participant.user_id)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
