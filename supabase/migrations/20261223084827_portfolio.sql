create table public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.portfolio_admins enable row level security;
grant select on public.portfolio_admins to authenticated;
create policy "Read own admin membership" on public.portfolio_admins
  for select to authenticated using (user_id = (select auth.uid()));

create function public.is_portfolio_admin() returns boolean
language sql stable set search_path = ''
as $$
  select exists (select 1 from public.portfolio_admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to authenticated;

create table public.portfolio (
  stage text primary key check (stage in ('draft', 'published')),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  revision integer not null default 0
);
alter table public.portfolio enable row level security;
grant select on public.portfolio to anon, authenticated;
grant update (content, revision) on public.portfolio to authenticated;
create policy "Read published content" on public.portfolio
  for select to anon, authenticated using (stage = 'published');
create policy "Read admin content" on public.portfolio
  for select to authenticated using ((select public.is_portfolio_admin()));
create policy "Update admin content" on public.portfolio
  for update to authenticated using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));

create function public.save_portfolio(document jsonb, expected_revision integer, publish boolean)
returns integer language plpgsql set search_path = ''
as $$
declare
  next_revision integer;
begin
  if not public.is_portfolio_admin() then
    raise exception 'Admin access required' using errcode = '42501';
  end if;

  update public.portfolio
    set content = document, revision = revision + 1
    where stage = 'draft' and revision = expected_revision
    returning revision into next_revision;

  if next_revision is null then
    raise exception 'Draft has changed' using errcode = '40001';
  end if;

  if publish then
    update public.portfolio set content = document, revision = next_revision where stage = 'published';
    if not found then
      raise exception 'Published row is missing';
    end if;
  end if;
  return next_revision;
end;
$$;
revoke all on function public.save_portfolio(jsonb, integer, boolean) from public;
grant execute on function public.save_portfolio(jsonb, integer, boolean) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-media', 'portfolio-media', false, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;

create function public.is_published_portfolio_media(object_name text) returns boolean
language sql stable set search_path = ''
as $$
  select exists (
    select 1 from public.portfolio
    where stage = 'published' and (
      content #>> '{profile,image}' = '/media/' || object_name
      or content #>> '{settings,favicon}' = '/media/' || object_name
      or jsonb_path_exists(content, '$.sections[*] ? (@.visible == true && @.id == "projects")')
         and jsonb_path_exists(content, '$.projects[*] ? (@.visible == true && @.image == $url)', jsonb_build_object('url', '/media/' || object_name))
      or jsonb_path_exists(content, '$.sections[*] ? (@.visible == true && @.id == "skills")')
         and jsonb_path_exists(content, '$.skills[*] ? (@.visible == true && @.image == $url)', jsonb_build_object('url', '/media/' || object_name))
      or jsonb_path_exists(content, '$.sections[*] ? (@.visible == true && @.id == "certificates")')
         and jsonb_path_exists(content, '$.certificates[*] ? (@.visible == true && @.image == $url)', jsonb_build_object('url', '/media/' || object_name))
    )
  );
$$;
revoke all on function public.is_published_portfolio_media(text) from public;
grant execute on function public.is_published_portfolio_media(text) to anon, authenticated;

create policy "Read published media" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'portfolio-media' and public.is_published_portfolio_media(name));
create policy "Read admin media" on storage.objects
  for select to authenticated using (bucket_id = 'portfolio-media' and (select public.is_portfolio_admin()));
create policy "Upload admin media" on storage.objects
  for insert to authenticated with check (bucket_id = 'portfolio-media' and (select public.is_portfolio_admin()));
