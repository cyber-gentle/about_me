-- Keep the existing schema and only write sections explicitly changed in this admin.
create or replace function public.save_portfolio_admin(p_data jsonb, p_deleted jsonb, p_expected timestamptz)
returns timestamptz language plpgsql security invoker set search_path = '' as $$
declare
  current_version timestamptz;
  current_value jsonb;
  new_version timestamptz;
  item jsonb;
  index_no integer;
  changes jsonb := coalesce(p_data->'_changedSections', '[]'::jsonb);
  project_meta jsonb;
  skill_meta jsonb;
  item_id uuid;
begin
  if (select auth.uid()) is null or not public.is_admin() then raise exception 'Not authorized'; end if;
  if jsonb_typeof(p_data) <> 'object' or jsonb_typeof(changes) <> 'array' then raise exception 'Invalid portfolio data'; end if;
  select s.updated_at, s.value into current_version, current_value from public.site_settings s where s.key = 'portfolio_v2' for update;
  if current_version is null or current_version is distinct from p_expected then raise exception 'Content changed elsewhere. Reload before saving.'; end if;
  current_value := coalesce(current_value, '{}'::jsonb);
  if changes ? 'projects' then
    project_meta := '{}'::jsonb;
    for item, index_no in select value, ordinality::integer from jsonb_array_elements(p_data->'projects') with ordinality loop
      item_id := (item->>'id')::uuid;
      if nullif(btrim(item->>'title'),'') is null then raise exception 'A project needs a title'; end if;
      insert into public.projects(id,title,description,tech,image,url,github_url,sort_order)
      values(item_id,item->>'title',coalesce(item->>'description',''),array(select jsonb_array_elements_text(coalesce(item->'tags','[]'::jsonb))),coalesce(item->>'imageUrl',''),coalesce(item->>'demo',''),coalesce(item->>'github',''),index_no-1)
      on conflict(id) do update set title=excluded.title, description=excluded.description, tech=excluded.tech, image=excluded.image, url=excluded.url, github_url=excluded.github_url, sort_order=excluded.sort_order;
      project_meta := jsonb_set(project_meta,array[item_id::text],jsonb_build_object('category',coalesce(item->>'category',''),'eyebrow',coalesce(item->>'eyebrow',''),'details',coalesce(item->>'details',''),'imageAlt',coalesce(item->>'imageAlt','')),true);
    end loop;
    for item in select value from jsonb_array_elements(coalesce(p_deleted->'projects','[]'::jsonb)) loop delete from public.projects where id=(item#>>'{}')::uuid; end loop;
    current_value := jsonb_set(current_value,'{projectMeta}',project_meta,true);
  end if;
  if changes ? 'skills' then
    skill_meta := '{}'::jsonb;
    for item, index_no in select value, ordinality::integer from jsonb_array_elements(p_data->'skills') with ordinality loop
      item_id := (item->>'id')::uuid;
      if nullif(btrim(item->>'title'),'') is null then raise exception 'A skill needs a title'; end if;
      insert into public.tech_stack(id,name,short,sort_order) values(item_id,item->>'title',coalesce(item->>'abbreviation',''),index_no-1)
      on conflict(id) do update set name=excluded.name, short=excluded.short, sort_order=excluded.sort_order;
      skill_meta := jsonb_set(skill_meta,array[item_id::text],jsonb_build_object('category',coalesce(item->>'category','infra'),'description',coalesce(item->>'description',''),'footer',coalesce(item->>'footer',''),'learning',coalesce((item->>'learning')::boolean,false),'logoUrl',coalesce(item->>'logoUrl',''),'localLogo',coalesce(item->>'localLogo','')),true);
    end loop;
    for item in select value from jsonb_array_elements(coalesce(p_deleted->'skills','[]'::jsonb)) loop delete from public.tech_stack where id=(item#>>'{}')::uuid; end loop;
    current_value := jsonb_set(current_value,'{skillMeta}',skill_meta,true);
  end if;
  -- Keep the single-testimonial branch below for older admin clients.
  if changes ? 'testimonials' then
    if jsonb_typeof(p_data->'testimonials') is distinct from 'array' then raise exception 'Invalid testimonials'; end if;
    for item, index_no in select value, ordinality::integer from jsonb_array_elements(p_data->'testimonials') with ordinality loop
      item_id := (item->>'id')::uuid;
      if item_id is null or nullif(btrim(item->>'quote'),'') is null or nullif(btrim(item->>'name'),'') is null or nullif(btrim(item->>'role'),'') is null then raise exception 'A testimonial needs an id, quote, name and role'; end if;
      insert into public.testimonials(id,quote,name,role,approved,sort_order)
      values(item_id,item->>'quote',item->>'name',item->>'role',true,index_no-1)
      on conflict(id) do update set quote=excluded.quote,name=excluded.name,role=excluded.role,sort_order=excluded.sort_order
      where public.testimonials.approved = true;
    end loop;
    for item in select value from jsonb_array_elements(coalesce(p_deleted->'testimonials','[]'::jsonb)) loop
      delete from public.testimonials where id=(item#>>'{}')::uuid and approved=true;
    end loop;
  end if;
  if changes ? 'testimonial' then
    item := p_data->'testimonial';
    if nullif(btrim(item->>'quote'),'') is null or nullif(btrim(item->>'name'),'') is null or nullif(btrim(item->>'role'),'') is null then raise exception 'A testimonial needs a quote, name and role'; end if;
    item_id := (item->>'id')::uuid;
    insert into public.testimonials(id,quote,name,role,approved) values(item_id,item->>'quote',item->>'name',item->>'role',true)
    on conflict(id) do update set quote=excluded.quote,name=excluded.name,role=excluded.role;
  end if;
  if changes ? 'profile' then current_value := jsonb_set(current_value,'{profile}',coalesce(p_data->'profile','{}'::jsonb),true); end if;
  if changes ? 'contact' then current_value := jsonb_set(current_value,'{contact}',coalesce(p_data->'contact','{}'::jsonb),true); end if;
  if changes ? 'notes' then
    if jsonb_typeof(p_data->'notes') <> 'array' then raise exception 'Invalid notes'; end if;
    current_value := jsonb_set(current_value,'{notes}',p_data->'notes',true);
  end if;
  update public.site_settings set value=current_value,updated_at=clock_timestamp() where key='portfolio_v2' returning updated_at into new_version;
  return new_version;
end;
$$;
revoke all on function public.save_portfolio_admin(jsonb,jsonb,timestamptz) from public, anon;
grant execute on function public.save_portfolio_admin(jsonb,jsonb,timestamptz) to authenticated;
