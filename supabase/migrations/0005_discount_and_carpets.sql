alter table quote add column if not exists discount bigint not null default 0 check (discount >= 0);
insert into service (business_id, name, name_he, unit, category, indoor)
  select id, 'Carpet, per m²', 'שטיח', 'm2', 'carpets', true from business b
  where not exists (select 1 from service s where s.business_id = b.id and s.category = 'carpets');
insert into price (business_id, service_id, amount, currency)
  select s.business_id, s.id, 10000, 'ILS' from service s
  where s.category = 'carpets' and s.unit = 'm2' and not exists (select 1 from price p where p.service_id = s.id);
update business set settings = jsonb_set(settings, '{min,ILS,carpets}', '25000') where settings #> '{min,ILS}' is not null and settings #> '{min,ILS,carpets}' is null;
