alter table public.gallery_items
  add column if not exists media_type text not null default 'image';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.gallery_items'::regclass
      and conname = 'gallery_items_media_type_check'
  ) then
    alter table public.gallery_items
      add constraint gallery_items_media_type_check check (media_type in ('image', 'video'));
  end if;
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.gallery_items'::regclass
      and conname = 'gallery_items_video_category_check'
  ) then
    alter table public.gallery_items
      add constraint gallery_items_video_category_check check (media_type = 'image' or category = 'motion_color');
  end if;
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('folki-media', 'folki-media', true, 1073741824, array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'])
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
