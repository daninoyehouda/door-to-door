-- editing a quote makes a new version; the first version is the root, and the older ones stay as they were sent
alter table quote add column if not exists root_id uuid references quote;
alter table quote add column if not exists version int not null default 1 check (version > 0);
-- the client is told the discount is because the cleaner is already in the building
alter table quote add column if not exists in_building boolean not null default false;
-- what was filled in, so the quote can be opened again and changed
alter table quote add column if not exists form jsonb;
create unique index if not exists quote_version on quote (root_id, version) where root_id is not null;
