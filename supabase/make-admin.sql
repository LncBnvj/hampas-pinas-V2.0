-- Run once, AFTER creating your user in Supabase > Authentication > Users > Add user (tick "Auto Confirm User").
insert into public.admins (user_id) select id from auth.users where email = 'hampaspinas@gmail.com' on conflict do nothing;
select u.email as admin_email from public.admins a join auth.users u on u.id = a.user_id;
