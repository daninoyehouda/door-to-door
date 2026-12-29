-- Door to door: foundation. PostgreSQL 15+ / Supabase.
-- Amounts are whole agorot or cents (bigint) with a currency. Times are timestamptz.
create extension if not exists btree_gist;

create type member_role   as enum ('owner','secretary','cleaner','sales');
create type registration  as enum ('none','osek_patur','osek_murshe','company','us_llc');
create type property_kind as enum ('tower','house','shop');
create type visit_result  as enum ('no_answer','said_no','follow_up','booked','client','do_not_knock');
create type quote_status  as enum ('draft','sent','accepted','declined','expired');
create type job_status    as enum ('penciled','booked','done','postponed','cancelled');
create type pay_kind      as enum ('deposit','balance','tip','refund');
create type pay_method    as enum ('cash','bit','transfer','card','other');
create type doc_type      as enum ('payment_summary','invoice','receipt','tax_invoice','tax_invoice_receipt');
create type doc_status    as enum ('draft','issued','paid','cancelled');
create type plan_status   as enum ('offered','active','paused','ended');

-- Who ---------------------------------------------------------------
create table business (
  id uuid primary key default gen_random_uuid(),
  name text not null, home_currency char(3) not null default 'ILS',
  registration registration not null default 'none', tax_id text,
  hourly_value bigint not null default 20000, hold_hours int not null default 48,
  review_link text, created_at timestamptz not null default now());

create table app_user (           -- id equals the Supabase login id
  id uuid primary key, name text not null, phone text, language text not null default 'en',
  created_at timestamptz not null default now());

create table membership (
  business_id uuid not null references business, user_id uuid not null references app_user,
  role member_role not null, active_from date not null default current_date, active_to date,
  primary key (business_id, user_id));

-- Where -------------------------------------------------------------
create table city (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  name text not null, country char(2) not null, currency char(3) not null, time_zone text not null,
  language text not null, tax_rate numeric(5,2) not null default 0, local_rules text,
  unique (business_id, name, country), unique (id, business_id));

create table sector (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  city_id uuid not null, name text not null, shape jsonb, assigned_to uuid references app_user,
  unique (city_id, name), unique (id, business_id),
  foreign key (city_id, business_id) references city (id, business_id));

create table property (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  city_id uuid not null, sector_id uuid, kind property_kind not null default 'tower',
  address text not null, lat double precision, lng double precision, floors int,
  layout_checked boolean not null default true, note text, unique (id, business_id),
  foreign key (city_id, business_id) references city (id, business_id),
  foreign key (sector_id, business_id) references sector (id, business_id));

create table door (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  property_id uuid not null, floor int, label text not null, position int,
  do_not_knock boolean not null default false,
  unique (property_id, label), unique (id, business_id),
  foreign key (property_id, business_id) references property (id, business_id));

-- Selling -----------------------------------------------------------
create table knock_session (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  user_id uuid not null references app_user, sector_id uuid references sector,
  started_at timestamptz not null default now(), ended_at timestamptz, weather text,
  check (ended_at is null or ended_at >= started_at));

create table visit (              -- one row per knock, never changed
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  door_id uuid not null, user_id uuid references app_user, session_id uuid references knock_session,
  result visit_result not null, at timestamptz not null default now(), time_known boolean not null default true,
  note text, foreign key (door_id, business_id) references door (id, business_id));
create index on visit (door_id, at desc);

create table knock_tally (        -- old paper counts, where single doors were not recorded
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  property_id uuid not null references property, day date, floor text,
  knocked int, opened int, no_answer int, numbers int, closed int);

create table customer (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  door_id uuid, city_id uuid, name text not null, phone text, email text, language text not null default 'he',
  address text, source text not null default 'door', referred_by uuid references customer,
  may_message boolean not null default true, note text, sheet_row int,
  created_at timestamptz not null default now(), archived_at timestamptz,
  unique (id, business_id), unique (business_id, sheet_row),
  foreign key (door_id, business_id) references door (id, business_id),
  foreign key (city_id, business_id) references city (id, business_id));
create index on customer (business_id, phone);

create table contact_link (
  customer_id uuid not null references customer on delete cascade, user_id uuid not null references app_user,
  business_id uuid not null references business, google_id text not null, synced_at timestamptz,
  primary key (customer_id, user_id), unique (user_id, google_id));

create table follow_up (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  customer_id uuid not null, action text not null, due date, done_at timestamptz, assigned_to uuid references app_user,
  foreign key (customer_id, business_id) references customer (id, business_id) on delete cascade);

create table service (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  name text not null, unit text not null, category text not null, indoor boolean not null default true,
  expected_minutes numeric(6,2), unique (business_id, name));

create table price (              -- a change adds a row, old rows get an end date
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  service_id uuid not null references service, city_id uuid references city,
  amount bigint not null check (amount >= 0), currency char(3) not null,
  valid_from date not null default current_date, valid_to date);

create table quote (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  customer_id uuid not null, created_by uuid references app_user, status quote_status not null default 'draft',
  door_price bigint not null, deposit_price bigint, currency char(3) not null, summary text,
  sent_at timestamptz, answered_at timestamptz, valid_until date, created_at timestamptz not null default now(),
  unique (id, business_id), foreign key (customer_id, business_id) references customer (id, business_id));

create table quote_line (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  quote_id uuid not null, service_id uuid references service, description text not null,
  quantity numeric(8,2) not null, unit_price bigint not null, difficulty text,
  foreign key (quote_id, business_id) references quote (id, business_id) on delete cascade);

-- Plans -------------------------------------------------------------
create table plan (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  customer_id uuid not null, services text not null, every_months int not null check (every_months > 0),
  price bigint not null, currency char(3) not null, status plan_status not null default 'offered',
  starts_on date, ended_reason text, foreign key (customer_id, business_id) references customer (id, business_id));

create table agreement (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  plan_id uuid references plan, quote_id uuid references quote, wording text not null,
  accepted_at timestamptz, accepted_by text);

-- Work --------------------------------------------------------------
create table job (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  customer_id uuid not null, quote_id uuid references quote, plan_id uuid references plan,
  status job_status not null default 'penciled', starts_at timestamptz, ends_at timestamptz,
  work_date date, summary text, agreed_price bigint not null default 0, currency char(3) not null,
  hold_expires_at timestamptz, weather_dependent boolean not null default false,
  created_at timestamptz not null default now(), unique (id, business_id),
  check (ends_at is null or ends_at > starts_at),
  foreign key (customer_id, business_id) references customer (id, business_id));

create table job_assignment (     -- the database refuses two overlapping jobs for one person
  job_id uuid not null, user_id uuid not null references app_user, business_id uuid not null references business,
  span tstzrange, primary key (job_id, user_id),
  foreign key (job_id, business_id) references job (id, business_id) on delete cascade,
  exclude using gist (user_id with =, span with &&));

create table time_entry (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  job_id uuid not null, user_id uuid references app_user, kind text not null default 'work' check (kind in ('work','travel')),
  started_at timestamptz, ended_at timestamptz, minutes int not null check (minutes >= 0), estimated boolean not null default false,
  foreign key (job_id, business_id) references job (id, business_id) on delete cascade);

create table work_count (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  job_id uuid not null, service_id uuid references service, what text not null, quantity int not null,
  difficulty text, minutes numeric(7,2), foreign key (job_id, business_id) references job (id, business_id) on delete cascade);

create table photo (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  job_id uuid not null, path text not null, stage text not null check (stage in ('before','after')),
  room text, taken_at timestamptz not null default now(), marketing_consent_at timestamptz,
  foreign key (job_id, business_id) references job (id, business_id) on delete cascade);

create table availability (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  user_id uuid not null references app_user, weekday int not null check (weekday between 0 and 6),
  from_time time not null, to_time time not null, check (to_time > from_time));

create table time_block (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  user_id uuid not null references app_user, starts_at timestamptz not null, ends_at timestamptz not null,
  reason text, google_event_id text, check (ends_at > starts_at));

-- Money -------------------------------------------------------------
create table invoice (            -- "payment_summary" until the business is registered
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  customer_id uuid not null, job_id uuid references job, quote_id uuid references quote,
  type doc_type not null default 'payment_summary', status doc_status not null default 'draft',
  number text, issued_at timestamptz, total bigint not null default 0, tax bigint not null default 0,
  currency char(3) not null, legal_url text, replaces uuid references invoice,
  unique (business_id, number), unique (id, business_id),
  check (status = 'draft' or number is not null),
  foreign key (customer_id, business_id) references customer (id, business_id));

create table invoice_line (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  invoice_id uuid not null, description text not null, quantity numeric(8,2) not null default 1,
  unit_price bigint not null, foreign key (invoice_id, business_id) references invoice (id, business_id) on delete cascade);

create table invoice_counter (business_id uuid references business, period char(7), last int not null, primary key (business_id, period));

create table payment (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  job_id uuid not null, invoice_id uuid references invoice, kind pay_kind not null, method pay_method not null default 'other',
  amount bigint not null check (amount > 0), currency char(3) not null, home_rate numeric(12,6) not null default 1,
  received_at timestamptz not null default now(), note text, foreign key (job_id, business_id) references job (id, business_id));

create table expense (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  category text not null, amount bigint not null, currency char(3) not null, spent_on date not null default current_date,
  job_id uuid references job, city_id uuid references city, note text);

create table loss (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  customer_id uuid not null references customer, quote_id uuid references quote, job_id uuid references job,
  amount bigint not null default 0, currency char(3) not null, reason text not null, detail text,
  lost_on date, win_back_on date, recovered_by_job uuid references job);

-- After the job -----------------------------------------------------
create table feedback (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  job_id uuid not null references job, score int check (score between 1 and 5), comment text, received_at timestamptz not null default now());

create table review_request (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  job_id uuid not null references job, platform text not null default 'google', sent_at timestamptz, reminded_at timestamptz, received_at timestamptz);

create table message (
  id uuid primary key default gen_random_uuid(), business_id uuid not null references business,
  customer_id uuid not null references customer on delete cascade, user_id uuid references app_user,
  channel text not null default 'whatsapp', template text, body text, opened_at timestamptz not null default now());

create table change_log (
  id bigint generated always as identity primary key, business_id uuid, table_name text not null, record_id uuid,
  before jsonb, after jsonb, user_id uuid, at timestamptz not null default now());

-- Rules in the database ----------------------------------------------
create function keep_visit() returns trigger language plpgsql as $$
begin raise exception 'A visit is history and cannot be changed. Add a new visit instead.'; end $$;
create trigger visit_is_history before update on visit for each row execute function keep_visit();

create function holds(s job_status) returns boolean language sql immutable as $$ select s in ('penciled','booked') $$;
create function sync_assignment() returns trigger language plpgsql as $$
declare j job;
begin
  if tg_table_name = 'job' then
    update job_assignment set span = case when holds(new.status) and new.ends_at is not null then tstzrange(new.starts_at,new.ends_at) end where job_id = new.id;
  else
    select * into j from job where id = new.job_id;
    new.span := case when holds(j.status) and j.ends_at is not null then tstzrange(j.starts_at,j.ends_at) end;
  end if;
  return new;
end $$;
create trigger job_moves after update of status, starts_at, ends_at on job for each row execute function sync_assignment();
create trigger assignment_span before insert on job_assignment for each row execute function sync_assignment();

-- Number: month, year and a counter that restarts each month, e.g. 122026_001
create function issue_invoice(p_id uuid) returns text language plpgsql as $$
declare i invoice; b business; tz text; per text; n int;
begin
  select * into i from invoice where id = p_id for update;
  if not found then raise exception 'Document not found'; end if;
  if i.status <> 'draft' then raise exception 'This document is already issued'; end if;
  select * into b from business where id = i.business_id;
  if b.registration = 'none' and i.type <> 'payment_summary' then
    raise exception 'The business is not registered yet, so only a payment summary can be issued'; end if;
  select coalesce(c.time_zone,'Asia/Jerusalem') into tz from customer k left join city c on c.id = k.city_id where k.id = i.customer_id;
  per := to_char(now() at time zone tz, 'FMMMYYYY');
  insert into invoice_counter values (i.business_id, per, 1)
    on conflict (business_id, period) do update set last = invoice_counter.last + 1 returning last into n;
  update invoice set number = per || '_' || lpad(n::text, greatest(3, length(n::text)), '0'), status = 'issued', issued_at = now() where id = p_id;
  return per || '_' || lpad(n::text, greatest(3, length(n::text)), '0');
end $$;

create function lock_issued() returns trigger language plpgsql as $$
begin
  if old.status <> 'draft' and (tg_op = 'DELETE' or (new.number,new.total,new.tax,new.type,new.customer_id,new.issued_at,new.currency)
     is distinct from (old.number,old.total,old.tax,old.type,old.customer_id,old.issued_at,old.currency) or new.status = 'draft') then
    raise exception 'An issued document cannot be edited. Cancel it and issue a new one.'; end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
create trigger issued_is_final before update or delete on invoice for each row execute function lock_issued();
create function lock_issued_line() returns trigger language plpgsql as $$
begin
  if exists (select 1 from invoice where id = coalesce(new.invoice_id, old.invoice_id) and status <> 'draft') then
    raise exception 'An issued document cannot be edited. Cancel it and issue a new one.'; end if;
  return coalesce(new, old);
end $$;
create trigger issued_lines_final before insert or update or delete on invoice_line for each row execute function lock_issued_line();

create function log_change() returns trigger language plpgsql security definer set search_path = public as $$
declare o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end; n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
begin insert into change_log(business_id,table_name,record_id,before,after,user_id)
  values ((coalesce(n,o)->>'business_id')::uuid, tg_table_name, (coalesce(n,o)->>'id')::uuid, o, n, auth.uid()); return null; end $$;
do $$ declare t text; begin foreach t in array array['quote','job','payment','invoice','price'] loop
  execute format('create trigger %I after update or delete on %I for each row execute function log_change()', t||'_log', t); end loop; end $$;

-- Who may see what ----------------------------------------------------
create function my_role(b uuid) returns member_role language sql stable security definer set search_path = public as $$
  select role from membership where business_id = b and user_id = auth.uid() and current_date between active_from and coalesce(active_to,'infinity') $$;

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop execute format('alter table %I enable row level security', t); end loop;
  -- The owner sees and changes everything in the business. Other roles get their own rules when the first person joins.
  for t in select table_name from information_schema.columns where table_schema='public' and column_name='business_id'
           and table_name in (select tablename from pg_tables where schemaname='public')
           and table_name not in ('membership','change_log') loop
    execute format('create policy owner_all on %I for all to authenticated using (my_role(business_id) = ''owner'') with check (my_role(business_id) = ''owner'')', t);
  end loop; end $$;
create policy owner_all  on business   for all    to authenticated using (my_role(id) = 'owner') with check (my_role(id) = 'owner');
create policy own_rows   on membership for select to authenticated using (user_id = auth.uid() or my_role(business_id) = 'owner');
create policy owner_adds on membership for insert to authenticated with check (my_role(business_id) = 'owner');
create policy owner_edits on membership for update to authenticated using (my_role(business_id) = 'owner') with check (my_role(business_id) = 'owner');
create policy owner_reads on change_log for select to authenticated using (my_role(business_id) = 'owner');
create policy self on app_user for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy team on app_user for select to authenticated using (exists (select 1 from membership m where m.user_id = app_user.id and my_role(m.business_id) = 'owner'));
revoke all on function my_role(uuid) from public, anon; grant execute on function my_role(uuid) to authenticated;

-- Answers the app reads --------------------------------------------------
create view door_now with (security_invoker = on) as
  select d.*, v.result, v.at as last_visit, v.time_known from door d
  left join lateral (select * from visit where door_id = d.id order by at desc, id limit 1) v on true;

create view job_money with (security_invoker = on) as
  select j.*, coalesce(p.paid,0) as paid, j.agreed_price - coalesce(p.paid,0) as balance, t.minutes from job j
  left join lateral (select sum(case kind when 'refund' then -amount when 'tip' then 0 else amount end) as paid from payment where job_id = j.id) p on true
  left join lateral (select sum(minutes) as minutes from time_entry where job_id = j.id and kind = 'work') t on true;

create view numbers_now with (security_invoker = on) as
  select b.id as business_id,
    (select count(*) from customer c where c.business_id=b.id and c.archived_at is null) as customers,
    (select count(*) from job j where j.business_id=b.id and j.status in ('booked','done','postponed')) as agreed_jobs,
    (select coalesce(sum(agreed_price),0) from job j where j.business_id=b.id and j.status in ('booked','done','postponed')) as agreed_revenue,
    (select coalesce(sum(paid),0) from job_money j where j.business_id=b.id) as paid,
    (select coalesce(sum(amount),0) from loss l where l.business_id=b.id) as lost,
    coalesce((select sum(knocked) from knock_tally k where k.business_id=b.id),0) + (select count(*) from visit v where v.business_id=b.id and v.session_id is not null) as knocked,
    coalesce((select sum(opened) from knock_tally k where k.business_id=b.id),0) + (select count(*) from visit v where v.business_id=b.id and v.session_id is not null and v.result <> 'no_answer') as opened
  from business b;
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
