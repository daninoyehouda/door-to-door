alter table business add column if not exists settings jsonb not null default '{"min":{"ILS":{"windows":30000,"sofas":25000}},"gap":{"ILS":10000},"deposit":{"ILS":10000},"travel_minutes":30}'::jsonb;
alter table service add column if not exists name_he text;
