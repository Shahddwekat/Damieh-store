-- The homepage has two looks: the bag with charms, or the store's own photos.
alter table public.store_settings
  add column hero_style text not null default 'charms'
  check (hero_style in ('charms', 'photos'));
