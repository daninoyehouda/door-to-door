alter table plan add column if not exists first_price bigint check (first_price >= 0); -- the first visit is paid on the spot, the monthly payments are for the next one
