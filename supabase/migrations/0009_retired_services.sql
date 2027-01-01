-- a service that is no longer offered: old quotes keep it, new quotes do not show it
alter table service add column if not exists retired_at timestamptz;
