-- Cell Mart Pro: Sample Catalog Seed (EN / SI / TA)
-- Run in Supabase SQL Editor after schema.sql to populate starter categories & products.

insert into public.categories (name_en, name_si, name_ta, slug)
values
  ('Smartphones', 'ස්මාර්ට්ෆෝන්', 'ஸ்மார்ட்போன்கள்', 'smartphones'),
  ('Tablets', 'ටැබ්ලට්', 'டேப்லெட்கள்', 'tablets'),
  ('Smart Watches', 'ස්මාර්ට් ඔරලෝසු', 'ஸ்மார்ட் வாட்ச்கள்', 'smart-watches'),
  ('Accessories', 'උපාංග', 'உபகரணங்கள்', 'accessories')
on conflict (slug) do nothing;

insert into public.products (
  category_id, name, slug, brand,
  description_en, description_si, description_ta,
  price_lkr, compare_at_price_lkr, is_active, is_featured
)
values
  (
    (select id from public.categories where slug = 'smartphones'),
    'Apex Titanium 16 Pro (256GB)',
    'apex-titanium-16-pro-256gb',
    'Apex',
    'Flagship 5G smartphone with grade-5 titanium frame, triple pro camera system, and all-day battery life.',
    'Grade-5 titanium frame, triple pro කැමරා පද්ධතිය සහ දවස පුරා බැටරි ආයු කාලය සහිත flagship 5G ස්මාර්ට්ෆෝනය.',
    'டைட்டானியம் வடிவமைப்பு, மூன்று புரோ கேமராக்கள் மற்றும் நாள் முழுவதும் நீடிக்கும் பேட்டரியுடன் கூடிய 5G ஸ்மார்ட்போன்.',
    389900,
    419900,
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'tablets'),
    'Slate Air OLED 11"',
    'slate-air-oled-11',
    'Slate',
    'Ultra-thin 120Hz OLED tablet crafted for creative work, streaming, and seamless productivity.',
    'නිර්මාණශීලී වැඩ සහ entertainment සඳහා 120Hz OLED display එකක් සහිත සිහින් ටැබ්ලට් එක.',
    'படைப்பாற்றல் மற்றும் பொழுதுபோக்கிற்கான 120Hz OLED திரையுடன் கூடிய மெல்லிய டேப்லெட்.',
    219500,
    239000,
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'smart-watches'),
    'Pulse Watch X Titanium',
    'pulse-watch-x-titanium',
    'Pulse',
    'Sapphire crystal smartwatch with dual-band GPS, continuous health telemetry, and 72-hour endurance.',
    'Sapphire crystal වීදුරු, dual-band GPS සහ පැය 72 බැටරි ආයු කාලය සහිත ස්මාර්ට් ඔරලෝසුව.',
    'சபையர் கண்ணாடி, GPS மற்றும் 72 மணிநேர பேட்டரி ஆயுளுடன் கூடிய ஸ்மார்ட் வாட்ச்.',
    129000,
    null,
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'accessories'),
    'Volt 65W GaN Fast Charge Kit',
    'volt-65w-gan-fast-charge-kit',
    'Volt',
    'Compact 65W GaN wall adapter paired with a 2m braided USB-C cable for rapid, cool charging.',
    'වේගවත් හා ආරක්ෂිත charging සඳහා 65W GaN charger එක සහ 2m braided USB-C cable එක.',
    'வேகமான பாதுகாப்பான சார்ஜிங்கிற்கான 65W GaN சார்ஜர் மற்றும் 2m USB-C கேபிள்.',
    14500,
    17500,
    true,
    true
  )
on conflict (slug) do nothing;

insert into public.product_images (product_id, image_url, alt_text, sort_order)
select id,
  case slug
    when 'apex-titanium-16-pro-256gb' then '/images/hero-phone.jpg'
    when 'slate-air-oled-11' then '/images/tablet.jpg'
    when 'pulse-watch-x-titanium' then '/images/watch.jpg'
    else '/images/charger.jpg'
  end,
  name,
  0
from public.products
where not exists (
  select 1 from public.product_images pi where pi.product_id = public.products.id
);

insert into public.inventory (product_id, quantity, low_stock_threshold)
select id, 12, 3
from public.products
on conflict (product_id) do nothing;
