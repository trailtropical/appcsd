-- ══ protocol_blocks : bloqueio vale só para o treino onde foi feito (0=A,1=B,2=C) ══
-- Igual ao protocol_extras (006). Bloqueios antigos ficam com session_idx NULL,
-- que continua valendo para os três treinos (nada muda para quem já tinha).
ALTER TABLE protocol_blocks ADD COLUMN IF NOT EXISTS session_idx integer;
