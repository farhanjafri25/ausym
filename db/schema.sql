-- Ausym schema. Lives in its own schema so it can share a Supabase "postgres" database safely.
create schema if not exists ausym;

create table if not exists ausym.accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  role text check (role in ('parent','teacher','therapist')),
  name text,
  created_at timestamptz not null default now()
);

create table if not exists ausym.otp_codes (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  code_hash text not null,
  attempts int not null default 0,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists otp_codes_email_idx on ausym.otp_codes (email, created_at desc);

create table if not exists ausym.sessions (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references ausym.accounts(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists ausym.children (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references ausym.accounts(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 30),
  age_range text not null check (age_range in ('2-4','5-7','8-10','11+')),
  avatar text not null check (avatar in ('bear','rabbit','cat','fox','panda','owl','penguin','frog')),
  level int not null default 1 check (level between 1 and 4),
  comm text[] not null default '{}',
  sense text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists children_account_idx on ausym.children (account_id);

-- Hard limit of 4 children per account, enforced in the database so no code path can bypass it.
create or replace function ausym.enforce_child_limit() returns trigger as $$
begin
  perform 1 from ausym.accounts where id = new.account_id for update;
  if (select count(*) from ausym.children where account_id = new.account_id) >= 4 then
    raise exception 'child_limit' using errcode = 'P0001';
  end if;
  return new;
end $$ language plpgsql;
drop trigger if exists children_limit on ausym.children;
create trigger children_limit before insert on ausym.children
  for each row execute function ausym.enforce_child_limit();

create table if not exists ausym.learning_events (
  id bigserial primary key,
  child_id uuid not null references ausym.children(id) on delete cascade,
  activity text not null,
  outcome text not null check (outcome in ('started','correct','retry')),
  created_at timestamptz not null default now()
);
create index if not exists learning_events_child_idx on ausym.learning_events (child_id, created_at desc);

create table if not exists ausym.custom_words (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references ausym.children(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 40),
  category text not null default 'My words',
  created_at timestamptz not null default now()
);

-- These tables are only ever reached through the app server, never directly from a browser.
alter table ausym.accounts enable row level security;
alter table ausym.otp_codes enable row level security;
alter table ausym.sessions enable row level security;
alter table ausym.children enable row level security;
alter table ausym.learning_events enable row level security;
alter table ausym.custom_words enable row level security;

-- ---- Learning additions (safe to run again) ----
alter table ausym.accounts add column if not exists onboarded_at timestamptz;
alter table ausym.children add column if not exists plan text[] not null default '{count,match}';
alter table ausym.learning_events add column if not exists level int;
alter table ausym.learning_events drop constraint if exists learning_events_outcome_check;
alter table ausym.learning_events add constraint learning_events_outcome_check
  check (outcome in ('started','correct','retry','finished'));
create index if not exists custom_words_child_idx on ausym.custom_words (child_id);
