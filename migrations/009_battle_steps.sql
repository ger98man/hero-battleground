-- Replay steps, append-only: one row per actor turn, written in the same transaction as the battle change.
-- (0.16.0 kept them in a growing JSON array inside battles.replay, which rewrote the whole array on every move.)
CREATE TABLE battle_steps (
  battle_id  BIGINT NOT NULL REFERENCES battles(id) ON DELETE CASCADE,
  seq        INT    NOT NULL,
  step       JSONB  NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (battle_id, seq)
);

INSERT INTO battle_steps (battle_id, seq, step)
SELECT b.id, s.ord::int, s.step
  FROM battles b, jsonb_array_elements(b.replay->'steps') WITH ORDINALITY AS s(step, ord)
 WHERE b.replay ? 'steps';

-- battles.replay now holds only the starting position.
UPDATE battles SET replay = replay - 'steps' WHERE replay ? 'steps';
