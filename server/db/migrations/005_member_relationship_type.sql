-- Store the person's relationship to the club independently of account permissions.
-- Existing records are conservatively classified as students for backwards compatibility.
ALTER TABLE members
  ADD COLUMN member_type VARCHAR(20) NOT NULL DEFAULT 'student';

ALTER TABLE members
  ADD CONSTRAINT members_member_type_check
  CHECK (member_type IN ('student', 'trainer', 'both'));

CREATE INDEX members_gym_type_status_idx
  ON members (gym_id, member_type, status);
