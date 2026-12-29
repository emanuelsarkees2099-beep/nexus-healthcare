-- AXVO security fix. Run once in Supabase: SQL Editor > New query > Run.
-- Needs SUPABASE_SERVICE_ROLE_KEY set on the web host.
-- Changes access rules only. No rows are edited or deleted.
begin;

-- 1. Submissions: stop the public from reading, editing or deleting them.
drop policy if exists "Own submissions" on public.submissions;
drop policy if exists "Users can view own submissions" on public.submissions;

-- 2. Admin role: a profile change can no longer make anyone an admin.
--    To grant admin, edit app_metadata on the user directly.
create or replace function public.sync_user_type_to_jwt()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update auth.users
  set raw_app_meta_data =
    coalesce(raw_app_meta_data, '{}'::jsonb) ||
    jsonb_build_object('user_type',
      case
        when raw_app_meta_data->>'user_type' in ('admin', 'super_admin')
          then raw_app_meta_data->>'user_type'
        when new.user_type = 'provider' then 'provider'
        else 'patient'
      end)
  where id = new.id;
  return new;
end;
$$;

drop policy if exists allow_insert on public.user_profiles;

-- 3. Clinic records: only the server may change them.
drop policy if exists cc_write_anon on public.clinic_cache;
drop policy if exists cc_update_anon on public.clinic_cache;

-- 4. Notification sign-ups and outcome reports: server only.
drop policy if exists "Users can read their own subscriptions" on public.push_subscriptions;
drop policy if exists "Users can update their own subscriptions" on public.push_subscriptions;
drop policy if exists "Users can delete their own subscriptions" on public.push_subscriptions;
drop policy if exists "Anyone can read outcomes" on public.outcomes;

commit;
