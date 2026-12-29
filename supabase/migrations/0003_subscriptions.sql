alter table plan add column if not exists quote_id uuid references quote;
alter table plan add column if not exists monthly_price bigint check (monthly_price > 0);
alter table plan add column if not exists pay_by text not null default 'visit' check (pay_by in ('visit','month'));
alter table plan add column if not exists created_at timestamptz not null default now();
alter table plan add column if not exists ended_on date;
create index if not exists plan_customer on plan (customer_id);
create index if not exists plan_quote on plan (quote_id);
create index if not exists job_plan on job (plan_id);
