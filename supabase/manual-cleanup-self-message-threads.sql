-- One-time cleanup: remove 1:1 threads where both participants are the same user.
-- Run in Supabase SQL editor when ready (no app migration required).
DELETE FROM message_threads
WHERE is_group = false
  AND participant_a = participant_b;
