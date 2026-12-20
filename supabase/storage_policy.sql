-- Cell Mart Pro: Storage Bucket Policies for `product-images`
-- Run in Supabase SQL Editor after creating the public `product-images` bucket.

drop policy if exists "Public read product-images" on storage.objects;
create policy "Public read product-images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Admins upload product-images" on storage.objects;
create policy "Admins upload product-images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins update product-images" on storage.objects;
create policy "Admins update product-images"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins delete product-images" on storage.objects;
create policy "Admins delete product-images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());
