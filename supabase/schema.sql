-- =========================================================
-- دعوة أحمد & سارة: جداول Supabase
-- شغّل الملف ده مرة واحدة من: Supabase Dashboard → SQL Editor
-- =========================================================

-- ---------- حائط التهاني ----------
create table if not exists public.wishes (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(btrim(name)) between 1 and 60),
  message     text not null check (char_length(btrim(message)) between 1 and 300),
  device_id   text not null check (char_length(device_id) <= 64),
  created_at  timestamptz not null default now()
);
create index if not exists wishes_created_at_idx on public.wishes (created_at desc);

alter table public.wishes enable row level security;

-- أي حد معاه اللينك يقدر يقرا ويكتب تهنئة، لكن مايعدّلش ولا يمسح
drop policy if exists "wishes are public" on public.wishes;
create policy "wishes are public" on public.wishes for select to anon, authenticated using (true);

drop policy if exists "anyone can add a wish" on public.wishes;
create policy "anyone can add a wish" on public.wishes for insert to anon, authenticated with check (true);

-- device_id مايظهرش للضيوف
revoke select on public.wishes from anon, authenticated;
grant select (id, name, message, created_at) on public.wishes to anon, authenticated;
grant insert (name, message, device_id) on public.wishes to anon, authenticated;

-- حد بسيط ضد السبام: 5 تهاني بالكتير لكل جهاز في الساعة
create or replace function public.wishes_rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.wishes
      where device_id = new.device_id and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'rate_limited';
  end if;
  return new;
end $$;

drop trigger if exists wishes_rate_limit on public.wishes;
create trigger wishes_rate_limit before insert on public.wishes
  for each row execute function public.wishes_rate_limit();

-- التهاني الجديدة توصل لحظياً (Realtime)
do $$ begin
  alter publication supabase_realtime add table public.wishes;
exception when duplicate_object then null; end $$;
