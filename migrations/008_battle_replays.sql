-- Battle replays: the starting position plus every change (events + a patch of the position),
-- see src/game/replay.ts. NULL for battles played before replays existed.
ALTER TABLE battles ADD COLUMN replay JSONB;
-- The battle history page lists finished battles of a hero, newest first (either side of a PvP battle).
CREATE INDEX battles_opponent_created_idx ON battles (opponent_hero_id, created_at DESC) WHERE opponent_hero_id IS NOT NULL;
