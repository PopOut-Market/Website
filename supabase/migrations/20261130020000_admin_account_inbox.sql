begin;

-- Fixed operator account ranges. Return only the data needed by the admin inbox.
create or replace function public.admin_account_inbox()
returns table(phone text, received bigint)
language sql stable security definer
set search_path = ''
as $$
  with targets as (
    select (base + offset_number)::text as local_number
    from (values (477777770), (488888880), (499999990)) as ranges(base)
    cross join generate_series(0, 9) as offsets(offset_number)
  )
  select t.local_number,
         case when u.id is not null then count(m.id) end as received
  from targets t
  left join auth.users u on u.phone in ('61' || t.local_number, '+61' || t.local_number)
                         and u.deleted_at is null
  left join public.messages m on m.recipient_id = u.id and m.message_type <> 'system'
  group by t.local_number, u.id
  order by t.local_number;
$$;

revoke all on function public.admin_account_inbox() from public, anon, authenticated;
grant execute on function public.admin_account_inbox() to service_role;
commit;
