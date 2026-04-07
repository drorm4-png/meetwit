-- MeetWite Database Functions
-- Business logic functions for ratings, statistics, and automated workflows

-- ============================================================================
-- RATING REVEAL SYSTEM
-- ============================================================================
-- Reveals ratings when both parties have rated OR 7 days have passed
-- Called after each rating is inserted, or via scheduled job

CREATE OR REPLACE FUNCTION reveal_ratings(p_meeting_id UUID)
RETURNS TABLE(rating_id UUID, revealed_at TIMESTAMPTZ) AS $$
DECLARE
  v_buyer_id UUID;
  v_seller_id UUID;
  v_meeting_created_at TIMESTAMPTZ;
  v_buyer_rated BOOLEAN;
  v_seller_rated BOOLEAN;
  v_days_elapsed NUMERIC;
  v_should_reveal BOOLEAN;
BEGIN
  -- Get meeting details
  SELECT buyer_id, seller_id, created_at
  INTO v_buyer_id, v_seller_id, v_meeting_created_at
  FROM meetings
  WHERE id = p_meeting_id;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  -- Check if both have rated
  SELECT EXISTS(SELECT 1 FROM ratings WHERE meeting_id = p_meeting_id AND rater_id = v_buyer_id)
  INTO v_buyer_rated;

  SELECT EXISTS(SELECT 1 FROM ratings WHERE meeting_id = p_meeting_id AND rater_id = v_seller_id)
  INTO v_seller_rated;

  -- Calculate days elapsed since meeting
  v_days_elapsed := (NOW() - v_meeting_created_at) / INTERVAL '1 day';

  -- Reveal if: (both rated) OR (7 days passed)
  v_should_reveal := (v_buyer_rated AND v_seller_rated) OR (v_days_elapsed >= 7);

  IF v_should_reveal THEN
    UPDATE ratings
    SET is_revealed = true, revealed_at = NOW()
    WHERE meeting_id = p_meeting_id AND is_revealed = false
    RETURNING ratings.id, ratings.revealed_at;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- SELLER STATISTICS CALCULATION
-- ============================================================================
-- Recalculates and denormalizes seller stats for performance
-- Called after each rating or meeting completion

CREATE OR REPLACE FUNCTION calculate_seller_stats(p_seller_id UUID)
RETURNS TABLE(seller_id UUID, rating_avg DECIMAL, rating_count INT, total_meetings INT) AS $$
DECLARE
  v_rating_avg DECIMAL(3, 2);
  v_rating_count INTEGER;
  v_total_meetings INTEGER;
BEGIN
  -- Calculate average rating (only from revealed ratings)
  SELECT AVG(overall_score)::DECIMAL(3, 2), COUNT(*)
  INTO v_rating_avg, v_rating_count
  FROM ratings
  WHERE rated_id = p_seller_id AND is_revealed = true;

  -- Count completed meetings
  SELECT COUNT(*)
  INTO v_total_meetings
  FROM meetings
  WHERE seller_id = p_seller_id AND status = 'completed';

  -- Update profile with calculated stats
  UPDATE profiles
  SET
    rating_avg = v_rating_avg,
    rating_count = COALESCE(v_rating_count, 0),
    total_meetings = COALESCE(v_total_meetings, 0),
    updated_at = NOW()
  WHERE id = p_seller_id;

  -- Return the calculated values
  RETURN QUERY
  SELECT p_seller_id, v_rating_avg, COALESCE(v_rating_count, 0), COALESCE(v_total_meetings, 0);
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- AUTO-CREATE CONVERSATION AFTER PAYMENT
-- ============================================================================
-- Automatically creates a conversation when payment is marked as 'held'
-- This enables buyer-seller communication after payment

CREATE OR REPLACE FUNCTION create_conversation_after_payment()
RETURNS TRIGGER AS $$
DECLARE
  v_buyer_id UUID;
  v_seller_id UUID;
BEGIN
  -- Only proceed when payment status changes to 'held' (payment confirmed)
  IF NEW.status = 'held' AND (OLD.status IS NULL OR OLD.status != 'held') THEN
    -- Get buyer and seller from the meeting
    SELECT buyer_id, seller_id
    INTO v_buyer_id, v_seller_id
    FROM meetings
    WHERE id = NEW.meeting_id;

    -- Create conversation if not already exists
    INSERT INTO conversations (meeting_id, buyer_id, seller_id)
    VALUES (NEW.meeting_id, v_buyer_id, v_seller_id)
    ON CONFLICT (meeting_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_create_conversation_after_payment
AFTER INSERT OR UPDATE ON payment_transactions
FOR EACH ROW
EXECUTE FUNCTION create_conversation_after_payment();

-- ============================================================================
-- AUTO-UPDATE SELLER STATS AFTER RATING
-- ============================================================================
-- Recalculates seller statistics whenever a rating is revealed

CREATE OR REPLACE FUNCTION update_seller_stats_after_rating()
RETURNS TRIGGER AS $$
BEGIN
  -- When a rating is revealed, update seller stats
  IF NEW.is_revealed = true AND (OLD.is_revealed = false OR OLD.is_revealed IS NULL) THEN
    PERFORM calculate_seller_stats(NEW.rated_id);
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_seller_stats_after_rating
AFTER INSERT OR UPDATE ON ratings
FOR EACH ROW
EXECUTE FUNCTION update_seller_stats_after_rating();

-- ============================================================================
-- AUTO-UPDATE MEETING STATUS ON PAYMENT
-- ============================================================================
-- Sets meeting status to 'confirmed' when payment is held

CREATE OR REPLACE FUNCTION confirm_meeting_on_payment()
RETURNS TRIGGER AS $$
BEGIN
  -- When payment is marked as 'held', confirm the meeting
  IF NEW.status = 'held' AND (OLD.status IS NULL OR OLD.status != 'held') THEN
    UPDATE meetings
    SET status = 'confirmed', updated_at = NOW()
    WHERE id = NEW.meeting_id AND status = 'pending';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_confirm_meeting_on_payment
AFTER INSERT OR UPDATE ON payment_transactions
FOR EACH ROW
EXECUTE FUNCTION confirm_meeting_on_payment();

-- ============================================================================
-- CREATE NOTIFICATION HELPER
-- ============================================================================
-- Inserts a notification for a user (called from app logic or other functions)

CREATE OR REPLACE FUNCTION create_notification(
  p_user_id UUID,
  p_type notification_type,
  p_title TEXT,
  p_message TEXT,
  p_action_url TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_notification_id UUID;
BEGIN
  INSERT INTO notifications (user_id, type, title, message, action_url)
  VALUES (p_user_id, p_type, p_title, p_message, p_action_url)
  RETURNING id INTO v_notification_id;

  RETURN v_notification_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- MARK CONVERSATION MESSAGES AS READ
-- ============================================================================
-- Marks all unread messages in a conversation as read

CREATE OR REPLACE FUNCTION mark_messages_as_read(
  p_conversation_id UUID,
  p_reader_id UUID
)
RETURNS INT AS $$
DECLARE
  v_updated_count INT;
BEGIN
  UPDATE messages
  SET read_at = NOW()
  WHERE
    conversation_id = p_conversation_id
    AND sender_id != p_reader_id
    AND read_at IS NULL
  RETURNING 1;

  GET DIAGNOSTICS v_updated_count = ROW_COUNT;
  RETURN v_updated_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- CANCEL MEETING WITH NOTIFICATIONS
-- ============================================================================
-- Cancels a meeting and notifies both parties

CREATE OR REPLACE FUNCTION cancel_meeting(
  p_meeting_id UUID,
  p_cancelled_by UUID,
  p_cancel_reason TEXT DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
  v_meeting meetings%ROWTYPE;
  v_other_user_id UUID;
  v_canceller_name TEXT;
BEGIN
  -- Get meeting details
  SELECT * INTO v_meeting FROM meetings WHERE id = p_meeting_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Meeting not found';
  END IF;

  -- Determine the other party
  IF v_meeting.buyer_id = p_cancelled_by THEN
    v_other_user_id := v_meeting.seller_id;
  ELSE
    v_other_user_id := v_meeting.buyer_id;
  END IF;

  -- Get canceller name
  SELECT display_name INTO v_canceller_name FROM profiles WHERE id = p_cancelled_by;

  -- Update meeting status
  UPDATE meetings
  SET
    status = 'cancelled',
    cancelled_by = p_cancelled_by,
    cancel_reason = p_cancel_reason,
    updated_at = NOW()
  WHERE id = p_meeting_id;

  -- Notify other party
  PERFORM create_notification(
    v_other_user_id,
    'meeting_cancelled'::notification_type,
    'Meeting Cancelled',
    'Your meeting with ' || COALESCE(v_canceller_name, 'a user') || ' has been cancelled. Reason: ' || COALESCE(p_cancel_reason, 'Not specified'),
    '/meetings/' || p_meeting_id
  );
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- GET UNREAD MESSAGE COUNT
-- ============================================================================
-- Returns count of unread messages for a user across all conversations

CREATE OR REPLACE FUNCTION get_unread_message_count(p_user_id UUID)
RETURNS INT AS $$
DECLARE
  v_count INT;
BEGIN
  SELECT COUNT(*)
  INTO v_count
  FROM messages m
  INNER JOIN conversations c ON m.conversation_id = c.id
  WHERE (c.buyer_id = p_user_id OR c.seller_id = p_user_id)
    AND m.sender_id != p_user_id
    AND m.read_at IS NULL;

  RETURN COALESCE(v_count, 0);
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON FUNCTION reveal_ratings(UUID) IS 'Reveals all ratings for a meeting when both parties have rated or 7 days have passed since meeting creation.';

COMMENT ON FUNCTION calculate_seller_stats(UUID) IS 'Recalculates and denormalizes seller statistics (rating_avg, rating_count, total_meetings) for performance.';

COMMENT ON FUNCTION create_notification(UUID, notification_type, TEXT, TEXT, TEXT) IS 'Creates a notification for a user.';

COMMENT ON FUNCTION mark_messages_as_read(UUID, UUID) IS 'Marks all unread messages in a conversation as read by a specific user.';

COMMENT ON FUNCTION cancel_meeting(UUID, UUID, TEXT) IS 'Cancels a meeting and notifies the other party.';

COMMENT ON FUNCTION get_unread_message_count(UUID) IS 'Returns the total count of unread messages for a user across all conversations.';
