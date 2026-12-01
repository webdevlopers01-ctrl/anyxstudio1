-- PostgreSQL requires new enum values to be committed before policies/functions use them.
alter type public.user_role add value if not exists 'manager';
alter type public.user_role add value if not exists 'designer';
alter type public.user_role add value if not exists 'vfx_artist';
alter type public.user_role add value if not exists 'store_manager';
alter type public.user_role add value if not exists 'support';
