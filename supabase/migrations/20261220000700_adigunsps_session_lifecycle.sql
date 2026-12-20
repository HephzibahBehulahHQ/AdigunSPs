-- Account status is derived from the caller's verified provider session only.
begin;
create function adigunsps.adigun_session_info()
returns jsonb language sql stable security definer set search_path = ''
as $$
  with caller as (
    select auth.uid() as uid, auth.jwt() as claims, statement_timestamp() as checked_at
  ), verified as (
    select s.user_id, s.session_id, c.checked_at,
      least(s.expires_at, p.not_after, to_timestamp((c.claims->>'exp')::double precision)) as deadline
    from caller c
    join adigunsps_private.verified_sessions s
      on s.user_id = c.uid and s.session_id::text = c.claims->>'session_id'
    join auth.sessions p on p.id = s.session_id and p.user_id = s.user_id
    join auth.users u on u.id = s.user_id and u.email_confirmed_at is not null and u.is_anonymous is not true
    where c.claims->>'is_anonymous' is distinct from 'true'
      and jsonb_typeof(c.claims->'exp') = 'number'
      and case when c.claims->>'exp' ~ '^[0-9]{1,12}$'
        then (c.claims->>'exp')::bigint > extract(epoch from c.checked_at)
        else false end
      and s.expires_at > c.checked_at
      and (p.not_after is null or p.not_after > c.checked_at)
  )
  select jsonb_build_object(
    'userId', user_id, 'sessionEpoch', session_id,
    'serverNow', floor(extract(epoch from checked_at) * 1000),
    'expiresAt', floor(extract(epoch from deadline) * 1000)
  ) from verified;
$$;

-- Existing restrictive project, version and profile policies call this helper.
create or replace function adigunsps_private.has_verified_session()
returns boolean language sql stable security definer set search_path = ''
as $$ select adigunsps.adigun_session_info() is not null; $$;

create function adigunsps.adigun_revoke_product_session()
returns boolean language plpgsql volatile security definer set search_path = ''
as $$
begin
  delete from adigunsps_private.verified_sessions
    where user_id = (select auth.uid())
      and session_id::text = (select auth.jwt()->>'session_id');
  return found;
end;
$$;
revoke all on function adigunsps.adigun_session_info(),
  adigunsps.adigun_revoke_product_session() from public, anon, authenticated;
grant execute on function adigunsps.adigun_session_info(),
  adigunsps.adigun_revoke_product_session() to authenticated;
commit;
