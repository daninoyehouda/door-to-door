-- a wrong apartment or building can be removed; what happened there stays in the history
alter table door add column if not exists removed_at timestamptz;
alter table property add column if not exists removed_at timestamptz;
-- the pin was set by standing there or by hand, so it is not moved again by itself
alter table property add column if not exists pin_exact boolean not null default false;
-- a wrong tap is cancelled, not changed: the visit stays in the history and is no longer counted
alter table visit add column if not exists voided_at timestamptz;
create or replace function keep_visit() returns trigger language plpgsql set search_path to 'public' as $$
begin if to_jsonb(new) - 'voided_at' = to_jsonb(old) - 'voided_at' then return new; end if;
  raise exception 'A visit is history and cannot be changed. Add a new visit instead.'; end $$;
create or replace view door_now with (security_invoker = on) as
  select d.id, d.business_id, d.property_id, d.floor, d.label, d.position, d.do_not_knock, v.result, v.at as last_visit, v.time_known, v.id as visit_id
  from door d join property p on p.id = d.property_id and p.removed_at is null
  left join lateral (select * from visit where door_id = d.id and voided_at is null order by at desc, id limit 1) v on true
  where d.removed_at is null;
create or replace view numbers_now with (security_invoker = on) as
  select b.id as business_id,
    (select count(*) from customer c where c.business_id=b.id and c.archived_at is null) as customers,
    (select count(*) from job j where j.business_id=b.id and j.status in ('booked','done','postponed')) as agreed_jobs,
    (select coalesce(sum(agreed_price),0) from job j where j.business_id=b.id and j.status in ('booked','done','postponed')) as agreed_revenue,
    (select coalesce(sum(paid),0) from job_money j where j.business_id=b.id) as paid,
    (select coalesce(sum(amount),0) from loss l where l.business_id=b.id) as lost,
    coalesce((select sum(knocked) from knock_tally k where k.business_id=b.id),0) + (select count(*) from visit v where v.business_id=b.id and v.time_known and v.voided_at is null) as knocked,
    coalesce((select sum(opened) from knock_tally k where k.business_id=b.id),0) + (select count(*) from visit v where v.business_id=b.id and v.time_known and v.voided_at is null and v.result <> 'no_answer') as opened
  from business b;
