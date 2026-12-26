-- Made-up delivery fees, for testing only. Replace them with the real ones.
update public.delivery_regions set fee = 10, is_enabled = true where name = 'الضفة الغربية';
update public.delivery_regions set fee = 20, is_enabled = true where name = 'القدس';
update public.delivery_regions set fee = 30, is_enabled = true where name = 'الداخل الفلسطيني';
