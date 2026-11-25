-- Several boards; every object belongs to exactly one of them.
-- Run once in the Supabase SQL editor.

create table boards (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  created_at timestamptz not null default now()
);

-- Only the backend (secret key) reaches the table; the public key gets nothing.
alter table boards enable row level security;

insert into boards (id, name) values ('mein-erstes-board', 'Mein erstes Board');

-- The default moves all existing objects into the first board, and keeps code that sends
-- no board_id working (e.g. the course state after `npm run sync`).
alter table objects
  add column board_id text not null default 'mein-erstes-board'
  references boards (id) on delete cascade;
