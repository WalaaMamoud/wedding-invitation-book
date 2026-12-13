-- =========================================================
-- تأكيد الحضور (RSVP): بيضيف للتهاني "هيحضر ولا لأ" و"عدد الأفراد"
-- شغّل الملف ده مرة واحدة من: Supabase Dashboard → SQL Editor
-- (بعد schema.sql، وينفع يتشغّل أكتر من مرة من غير مشاكل)
-- =========================================================

alter table public.wishes add column if not exists attending boolean;
alter table public.wishes add column if not exists guests smallint;

alter table public.wishes drop constraint if exists wishes_guests_check;
alter table public.wishes add constraint wishes_guests_check check (guests is null or guests between 1 and 10);

-- التهنئة بقت اختيارية (ممكن الضيف يأكّد حضوره من غير ما يكتب تهنئة)
alter table public.wishes drop constraint if exists wishes_message_check;
alter table public.wishes add constraint wishes_message_check check (char_length(btrim(message)) <= 300);

-- الضيوف يقدروا يبعتوا الحضور وعدد الأفراد، لكن مايقروهمش:
-- مين جاي ومين معتذر بيبان للعرسان بس (من Table Editor في Supabase)
grant insert (attending, guests) on public.wishes to anon, authenticated;
