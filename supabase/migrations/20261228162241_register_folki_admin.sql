do $$
declare
  matching_users integer;
  admin_user_id uuid;
  admin_email text;
begin
  select
    count(*),
    (array_agg(id order by created_at desc))[1],
    (array_agg(email order by created_at desc))[1]
  into matching_users, admin_user_id, admin_email
  from auth.users
  where lower(email) = lower('prakosoagung556@gmail.com');

  if matching_users = 0 then
    raise exception 'Admin Auth user not found. Create the account in Supabase Authentication first.';
  end if;

  if matching_users > 1 then
    raise exception 'More than one Auth user matches the admin email. Resolve duplicate accounts before retrying.';
  end if;

  insert into public.admin_users (user_id, email)
  values (admin_user_id, admin_email)
  on conflict (user_id) do update
    set email = excluded.email;
end;
$$;
