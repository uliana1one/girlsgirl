-- Layer 2a: store photo storage paths on requests.
-- Nullable JSON array; existing rows default to empty array.

alter table public.requests
  add column if not exists photos jsonb not null default '[]'::jsonb;
