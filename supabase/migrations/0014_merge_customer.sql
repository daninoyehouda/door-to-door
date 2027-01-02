-- the same person saved twice becomes one: everything moves to the one that stays, the other is hidden
create or replace function merge_customer(p_from uuid, p_to uuid) returns void language plpgsql security invoker set search_path to 'public' as $$
declare a customer; b customer;
begin
  select * into a from customer where id = p_from; select * into b from customer where id = p_to;
  if a.id is null or b.id is null or a.id = b.id or a.business_id <> b.business_id then raise exception 'These two customers cannot be joined'; end if;
  update quote set customer_id = b.id where customer_id = a.id;
  update job set customer_id = b.id where customer_id = a.id;
  update plan set customer_id = b.id where customer_id = a.id;
  update follow_up set customer_id = b.id where customer_id = a.id;
  update message set customer_id = b.id where customer_id = a.id;
  update loss set customer_id = b.id where customer_id = a.id;
  update auto_change set customer_id = b.id where customer_id = a.id;
  update invoice set customer_id = b.id where customer_id = a.id and status = 'draft';
  update customer set referred_by = b.id where referred_by = a.id and id <> b.id;
  update customer set phone = coalesce(b.phone, a.phone), email = coalesce(b.email, a.email),
    door_id = coalesce(a.door_id, b.door_id), city_id = coalesce(a.city_id, b.city_id),
    address = case when a.door_id is not null then a.address else coalesce(b.address, a.address) end,
    note = nullif(concat_ws(E'\n', b.note, a.note, case when a.phone <> b.phone then 'Other number: ' || a.phone end), '')
    where id = b.id;
  update customer set archived_at = now() where id = a.id;
end $$;
revoke all on function merge_customer(uuid, uuid) from public, anon;
grant execute on function merge_customer(uuid, uuid) to authenticated;
