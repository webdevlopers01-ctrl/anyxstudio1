alter table public.products
  add column if not exists cover_image_url text;

alter table public.products
  drop constraint if exists products_cover_image_url_length_check;

alter table public.products
  add constraint products_cover_image_url_length_check
  check (cover_image_url is null or char_length(cover_image_url) between 1 and 2000);
