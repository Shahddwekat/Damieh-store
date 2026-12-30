-- A third look for the homepage: charms on a phone case.
begin;

alter table public.store_settings
  drop constraint store_settings_hero_style_check;
alter table public.store_settings
  add constraint store_settings_hero_style_check
  check (hero_style in ('charms', 'case', 'photos'));

commit;
