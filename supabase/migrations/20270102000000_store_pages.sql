-- Pages the store writes itself: who we are, delivery, returns, crochet, privacy.
begin;

create table public.store_pages (
  slug text primary key check (slug ~ '^[a-z]+$'),
  title text not null,
  body text not null check (length(body) <= 6000),
  is_visible boolean not null default false,
  sort_order int not null,
  -- [Square brackets] are blanks that still need an answer
  check (not is_visible or body !~ '[][]')
);

alter table public.store_pages enable row level security;

revoke all on public.store_pages from anon, authenticated;
grant select on public.store_pages to anon, authenticated;
grant update (body, is_visible) on public.store_pages to authenticated;

create policy "Public reads visible pages" on public.store_pages
  for select to anon, authenticated using (is_visible);
create policy "Admins read all pages" on public.store_pages
  for select to authenticated using ((select private.is_admin()));
create policy "Admins update pages" on public.store_pages
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- The number of the store in the e-commerce register, shown in the footer
alter table public.store_settings
  add column register_number text check (length(register_number) <= 40);

-- First drafts. They stay hidden until the blanks are filled.
insert into public.store_pages (slug, title, sort_order, body) values
('about', 'مين إحنا', 1,
'ضَمّة متجر فلسطيني للإكسسوارات والحقائب وكفرات الموبايل والكروشيه.

# المتجر
- اسم المتجر المسجّل: [اسم المتجر بالسجل]
- العنوان: [المدينة والعنوان]

# التواصل
- الإيميل: [الإيميل]
- بنرد عليك: [الأيام والساعات]

# إذا عندك شكوى
ابعتيلنا رقم الطلب وشو المشكلة، وبنرد عليك خلال [كم يوم].'),

('delivery', 'التوصيل والدفع', 2,
'# كيف بيوصلك الطلب
- بنتواصل معك على رقمك لنأكد الطلب، وبعدها بنجهزه.
- بنبعته مع [اسم شركة التوصيل].
- بتقدري تعرفي وين وصل من صفحة «تتبعي طلبك».

# المدة
- بنجهز الطلب خلال [كم يوم].
- بعدها بياخد التوصيل [كم يوم].
- القطع اللي بنعملها عند الطلب بتاخد وقت أطول، وبنخبرك فيه قبل ما نبلّش.

# الدفع
- الدفع كاش بالشيكل لما يوصلك الطلب.
- المجموع مع التوصيل بيبيّن قبل ما تأكدي الطلب.

# إذا ما قدرتي تستلمي
[شو بيصير إذا الزبونة ما ردّت أو ما استلمت]'),

('returns', 'الإرجاع والتبديل', 3,
'# إذا وصلك غلط، أو فيه عيب، أو تأخر عن موعده
- ابعتيلنا رقم الطلب وصورة للقطعة.
- بترجعيها على حسابنا، وبنبدلها أو بنرجعلك المبلغ خلال أسبوعين كحد أقصى.

# إذا غيّرتي رأيك
- بتقدري ترجعي أو تبدلي خلال [كم يوم] من يوم الاستلام.
- لازم تكون القطعة مش مستعملة وبحالتها متل ما وصلتك.
- توصيل الإرجاع على [مين بيدفع].

# شو ما بيترجع
هاي القطع ما بترجع إلا إذا فيها عيب:
- القطع اللي انعملت خصيصاً إلك.
- [أي منتجات ثانية ما بتترجع]

# الكفالة
[شو بتغطي الكفالة وقديش مدتها، أو اكتبي إنه ما في كفالة]'),

('crochet', 'الكروشيه حسب الطلب', 4,
'# كيف بنشتغل
- بتحكيلنا فكرتك، وبنتفق على التصميم والألوان والسعر قبل ما نبلّش.
- الشغل بياخد عادةً [كم يوم] من يوم ما نتفق.
- الشغل يدوي، فممكن يكون في فروقات بسيطة عن الصور.

# العربون
[قديش العربون وكيف بيندفع، أو اكتبي إنه ما في عربون]

# الإلغاء
- قبل ما نبلّش الشغل، بتقدري تلغي بدون ما تدفعي إشي.
- بعد ما نبلّش: [شو بيصير إذا الزبونة لغت]

# إذا في عيب
بنصلحها أو بنعملها من جديد أو بنرجعلك المبلغ.'),

('privacy', 'الخصوصية', 5,
'# شو بناخد منك
- لما تطلبي: اسمك، رقمك، عنوانك، وأي ملاحظات بتكتبيها.
- ما بناخد رقم بطاقة، لأن الدفع عند الاستلام.

# ليش بناخدها
بس عشان نجهز طلبك ونوصله ونتواصل معك بخصوصه. ما بنبيعها، وما بنستعملها لإعلانات.

# مين بيشوفها
- إحنا.
- شركة التوصيل بتاخد اسمك ورقمك وعنوانك والمبلغ، عشان توصلك.
- معلومات الطلبات محفوظة عند شركة استضافة اسمها Supabase.
- إذا حكيتي معنا على واتساب، بتنطبق كمان سياسة واتساب.

# قديش بتضل عنا
بنمسح اسمك ورقمك وعنوانك بعد [كم شهر] من ما يخلص طلبك. بتضل بس الأغراض والمبلغ، بدون اسم.

# على جهازك
السلة والمفضلة محفوظات على جهازك إنتِ، وبتقدري تمسحيهم من المتصفح.

# حقك
بأي وقت بتقدري تطلبي تشوفي معلوماتك أو تعدليها أو تمسحيها. ابعتيلنا على واتساب.');

commit;
