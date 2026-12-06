-- Add optional relationship categories without changing existing testimonial rows or policies.
alter table public.testimonials add column if not exists relationship text;
alter table public.testimonials add constraint testimonials_relationship_check check (relationship is null or relationship in ('client','colleague','collaborator','other'));
-- Add a portfolio-only skill list without modifying the shared tech_stack table.
-- Existing RPC remains available to older clients. The new RPC calls it under invoker RLS.
create or replace function public.save_portfolio_admin_v3(p_data jsonb, p_deleted jsonb, p_expected timestamptz)
returns timestamptz language plpgsql security invoker set search_path = '' as $$
declare
  changes jsonb := coalesce(p_data->'_changedSections', '[]'::jsonb);
  non_skill_changes jsonb;
  new_version timestamptz;
  item jsonb;
  seen_ids uuid[] := array[]::uuid[];
  item_id uuid;
begin
  if (select auth.uid()) is null or not public.is_admin() then raise exception 'Not authorized'; end if;
  if jsonb_typeof(p_data) is distinct from 'object' or jsonb_typeof(changes) is distinct from 'array' then raise exception 'Invalid portfolio data'; end if;
  if changes ? 'skills' then
    if jsonb_typeof(p_data->'skills') is distinct from 'array' then raise exception 'Invalid skills'; end if;
    for item in select value from jsonb_array_elements(p_data->'skills') loop
      item_id := (item->>'id')::uuid;
      if item_id is null or item_id = any(seen_ids) or nullif(btrim(item->>'title'),'') is null then raise exception 'Each skill needs a unique id and a title'; end if;
      if coalesce(item->>'status','') not in ('planned','learning','used_learning','learned') then raise exception 'Invalid skill status'; end if;
      seen_ids := array_append(seen_ids,item_id);
    end loop;
  end if;
  select coalesce(jsonb_agg(value),'[]'::jsonb) into non_skill_changes from jsonb_array_elements(changes) where value <> '"skills"'::jsonb;
  new_version := public.save_portfolio_admin(p_data || jsonb_build_object('_changedSections',non_skill_changes), p_deleted, p_expected);
  if changes ? 'skills' then
    update public.site_settings set value=jsonb_set(coalesce(value,'{}'::jsonb),'{portfolioSkills}',p_data->'skills',true),updated_at=clock_timestamp()
      where key='portfolio_v2' returning updated_at into new_version;
  end if;
  if changes ? 'testimonials' then
    for item in select value from jsonb_array_elements(p_data->'testimonials') loop
      if item ? 'relationship' then
        if nullif(item->>'relationship','') is not null and item->>'relationship' not in ('client','colleague','collaborator','other') then raise exception 'Invalid testimonial relationship'; end if;
        update public.testimonials set relationship=nullif(item->>'relationship','') where id=(item->>'id')::uuid and approved=true;
      end if;
    end loop;
  end if;
  return new_version;
end;
$$;
revoke all on function public.save_portfolio_admin_v3(jsonb,jsonb,timestamptz) from public, anon;
grant execute on function public.save_portfolio_admin_v3(jsonb,jsonb,timestamptz) to authenticated;
