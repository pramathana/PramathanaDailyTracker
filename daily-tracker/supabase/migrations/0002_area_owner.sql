-- Foreign-key checks ignore RLS, so a user could link rows to someone else's life area.
create or replace function public.check_area_owner() returns trigger
language plpgsql as $$
begin
  if new.area_id is not null and not exists (
    select 1 from public.life_areas a where a.id = new.area_id and a.user_id = new.user_id
  ) then
    raise exception 'life area does not belong to user';
  end if;
  return new;
end $$;

create trigger tasks_area_owner before insert or update of area_id on public.tasks
  for each row execute function public.check_area_owner();
create trigger habits_area_owner before insert or update of area_id on public.habits
  for each row execute function public.check_area_owner();
create trigger goals_area_owner before insert or update of area_id on public.goals
  for each row execute function public.check_area_owner();
