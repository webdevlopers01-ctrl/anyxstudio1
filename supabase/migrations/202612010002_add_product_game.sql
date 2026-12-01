alter table public.products
  add column if not exists game text;

alter table public.products
  drop constraint if exists products_game_length_check;

alter table public.products
  add constraint products_game_length_check
  check (game is null or char_length(game) between 2 and 60);

create index if not exists products_published_game_idx
  on public.products (game)
  where status = 'published';
