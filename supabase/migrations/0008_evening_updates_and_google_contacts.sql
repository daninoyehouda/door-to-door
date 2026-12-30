-- what the evening WhatsApp reading changed, or needs to ask
create table if not exists auto_change (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  customer_id uuid references customer, kind text not null default 'change' check (kind in ('change','question')),
  what text not null, at timestamptz not null default now(), seen_at timestamptz);
create table if not exists sync_state (
  business_id uuid not null references business, key text not null, at timestamptz not null, note text, primary key (business_id, key));
alter table auto_change enable row level security;
alter table sync_state enable row level security;
drop policy if exists owner_all on auto_change;
create policy owner_all on auto_change for all to authenticated using (my_role(business_id) = 'owner') with check (my_role(business_id) = 'owner');
drop policy if exists owner_all on sync_state;
create policy owner_all on sync_state for all to authenticated using (my_role(business_id) = 'owner') with check (my_role(business_id) = 'owner');
revoke all on auto_change, sync_state from anon;
grant select, insert, update, delete on auto_change, sync_state to authenticated;
create index if not exists auto_change_open on auto_change (business_id) where seen_at is null;
alter table customer add column if not exists google_id text;
alter table customer add column if not exists google_synced_at timestamptz;
