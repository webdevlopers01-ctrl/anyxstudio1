-- Expand owner-managed homepage logo slots from 12 to 25.
alter table public.home_media_slots
  drop constraint if exists home_media_slots_slot_range;

alter table public.home_media_slots
  add constraint home_media_slots_slot_range check (
    (section_key = 'card' and slot_number between 1 and 18)
    or (section_key = 'logo' and slot_number between 1 and 25)
  );
