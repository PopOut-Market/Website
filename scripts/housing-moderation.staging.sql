-- Run with app-v2/scripts/supabase-sql.sh staging -f <this-file>.
-- Uses transaction-local roles and synthetic rows. Always rolls back.
begin;
set local statement_timeout='30s';
create function pg_temp.check_true(ok boolean, label text) returns void language plpgsql as $$
begin
  if ok is distinct from true then raise exception 'Failed: %',label; end if;
end $$;
do $$
declare
  owner_id uuid:=gen_random_uuid();
  reporter uuid:=gen_random_uuid();
  operator_id uuid:=gen_random_uuid();
  listing uuid;
  report uuid;
  suburb bigint;
  kind text;
  room_id text;
  decision jsonb;
  appeal jsonb;
begin
  insert into auth.users(id) values(owner_id),(reporter),(operator_id);
  insert into public.profiles(id,user_number) values(owner_id,'98719551'),(reporter,'98719552'),(operator_id,'98719553');
  update public.profiles set nickname='Housing QA' where id in (owner_id,reporter,operator_id);
  insert into public.reward_admins(user_id) values(operator_id);
  select id into strict suburb from public.suburbs where is_active and state_code='VIC' order by id limit 1;
  foreach kind in array array['rooms','entire'] loop
    perform set_config('request.jwt.claim.sub','',true);
    listing:=gen_random_uuid();
    report:=gen_random_uuid();
    room_id:=case when kind='rooms' then 'a' else 'entire' end;
    insert into public.housing_uploads(id,owner_id) values(listing,owner_id);
    insert into public.housing_listings(id,upload_id,owner_id,detail,photo_paths)
    values(listing,listing,owner_id,jsonb_build_object('id',listing,'kind',kind,'description','Synthetic staging report',
      'suburb_id',suburb,'rooms',jsonb_build_array(jsonb_build_object('id',room_id,'rent_cents',25000))),'{}');

    set local role authenticated;
    perform set_config('request.jwt.claim.sub',reporter::text,true);
    perform pg_temp.check_true(public.get_housing_detail_v9(listing) is not null,kind||' visible before report');
    insert into public.post_reports(id,reporter_id,housing_listing_id,reason) values(report,reporter,listing,'spam');
    perform set_config('request.jwt.claim.sub',operator_id::text,true);
    perform pg_temp.check_true(public.admin_get_housing_report_snapshot(report) @> jsonb_build_object(
      'housing_listing_id',listing,'kind',kind,'description','Synthetic staging report','edited_since_report',false),kind||' report evidence');
    decision:=public.admin_restrict_housing_listing(listing,'spam','Synthetic staging review');
    perform pg_temp.check_true(decision->>'changed'='true',kind||' restriction created');
    perform pg_temp.check_true(public.admin_get_housing_listing_for_moderation(listing)#>>'{restriction,reason_code}'='spam',kind||' admin detail');
    perform set_config('request.jwt.claim.sub',reporter::text,true);
    perform pg_temp.check_true(public.get_housing_detail_v9(listing) is null,kind||' hidden');
    perform set_config('request.jwt.claim.sub',owner_id::text,true);
    appeal:=public.submit_housing_restriction_appeal(listing,(decision->>'restriction_id')::bigint,'spam','Synthetic owner appeal');
    perform pg_temp.check_true(appeal->>'status'='open',kind||' appeal opened');
    perform set_config('request.jwt.claim.sub',operator_id::text,true);
    perform pg_temp.check_true(public.admin_resolve_housing_appeal((appeal->>'appeal_id')::bigint,true)->>'changed'='true',kind||' appeal upheld');
    perform set_config('request.jwt.claim.sub',reporter::text,true);
    perform pg_temp.check_true(public.get_housing_detail_v9(listing) is not null,kind||' visible after reinstatement');
    reset role;
    set local role service_role;
    update public.post_reports set status='actioned',admin_notes='Synthetic review completed' where id=report and status='pending';
    perform pg_temp.check_true((select status='actioned' from public.post_reports where id=report),kind||' triage');
    reset role;
  end loop;
end $$;
select 'Share and Rent passed' as result;
rollback;
