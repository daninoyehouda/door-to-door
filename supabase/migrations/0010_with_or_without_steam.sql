-- a fabric quote can include steam cleaning and anti-odour treatment, offer a lower price without them, or both
alter table quote add column if not exists care text check (care in ('both','full','basic'));
alter table quote add column if not exists basic_price bigint check (basic_price >= 0);
