-- Homepage photos that take turns. Works with or without the older
-- single-photo column, and keeps its photo.
begin;

alter table public.store_settings add column if not exists hero_image text;
alter table public.store_settings
  add column hero_images text[] not null default '{}'
  check (cardinality(hero_images) <= 5);

update public.store_settings
set hero_images = array[hero_image]
where id = 1 and hero_image is not null;

alter table public.store_settings drop column hero_image;

commit;
