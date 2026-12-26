-- Sample data for the test project only. Prices and stock are made up.
begin;

insert into public.categories (slug, name, sort_order) values
  ('bags', 'حقائب', 1),
  ('accessories', 'إكسسوارات', 2),
  ('phone-cases', 'كفرات موبايل', 3),
  ('crochet', 'كروشيه', 4);

insert into public.products
  (slug, name, description, material, price, made_to_order, created_at)
values
  ('phone-case', 'كفر موبايل', 'وصف تجريبي: كفر بيحمي موبايلك وبحلّيه.', null, 50, false, now()),
  ('crochet-bag', 'حقيبة كروشيه', 'وصف تجريبي: حقيبة كروشيه شغل إيد.', null, 60, true, now() - interval '1 minute'),
  ('pearl-earrings', 'أقراط لؤلؤ', 'وصف تجريبي: أقراط ناعمة بتلبق مع كل طلعة.', null, 10, false, now() - interval '2 minutes'),
  ('dainty-ring', 'خاتم ناعم', 'وصف تجريبي: خاتم بسيط لكل يوم.', 'مادة تجريبية', 20, false, now() - interval '3 minutes'),
  ('satin-hair-tie', 'ربطة شعر ساتان', 'وصف تجريبي: ربطة ساتان ناعمة على الشعر.', null, 30, false, now() - interval '4 minutes'),
  ('mini-bag', 'حقيبة صغيرة', 'وصف تجريبي: حقيبة صغيرة للأساسيات.', null, 40, false, now() - interval '5 minutes');

insert into public.product_categories (product_id, category_id)
select p.id, c.id
from (values
  ('phone-case', 'phone-cases'),
  ('crochet-bag', 'crochet'),
  ('crochet-bag', 'bags'),
  ('pearl-earrings', 'accessories'),
  ('dainty-ring', 'accessories'),
  ('satin-hair-tie', 'accessories'),
  ('mini-bag', 'bags')
) as link (product_slug, category_slug)
join public.products p on p.slug = link.product_slug
join public.categories c on c.slug = link.category_slug;

insert into public.product_variants
  (product_id, color_name, color_hex, size, stock, sort_order)
select p.id, v.color_name, v.color_hex, v.size, v.stock, v.sort_order
from (values
  ('phone-case', null, null, null, 6, 1),
  ('crochet-bag', 'بيج', '#e6d0b8', null, 5, 1),
  ('crochet-bag', 'أحمر', '#c81e2b', null, 5, 2),
  ('pearl-earrings', null, null, null, 5, 1),
  ('dainty-ring', 'ذهبي', '#d4af37', '6', 3, 1),
  ('dainty-ring', 'ذهبي', '#d4af37', '7', 2, 2),
  ('dainty-ring', 'ذهبي', '#d4af37', '8', 0, 3),
  ('dainty-ring', 'فضي', '#c0c0c0', '6', 5, 4),
  ('dainty-ring', 'فضي', '#c0c0c0', '7', 1, 5),
  ('dainty-ring', 'فضي', '#c0c0c0', '8', 4, 6),
  ('satin-hair-tie', 'أحمر', '#c81e2b', null, 3, 1),
  ('satin-hair-tie', 'بيج', '#e6d0b8', null, 5, 2),
  ('satin-hair-tie', 'بني', '#6b3e2e', null, 0, 3),
  ('mini-bag', null, null, null, 0, 1)
) as v (product_slug, color_name, color_hex, size, stock, sort_order)
join public.products p on p.slug = v.product_slug;

-- Real fees are not known yet, so the regions stay switched off
insert into public.delivery_regions (name, sort_order) values
  ('الضفة الغربية', 1),
  ('القدس', 2),
  ('الداخل الفلسطيني', 3);

insert into public.store_settings
  (hero_title, hero_text, instagram_url, tiktok_url)
values (
  'تفاصيل صغيرة بتحلّي يومك',
  'إكسسوارات وحقائب وهدايا مختارة بحب، إلك أو لحدا بتحبيه.',
  'https://www.instagram.com/damieh._/',
  'https://www.tiktok.com/@damieh.5'
);

commit;
