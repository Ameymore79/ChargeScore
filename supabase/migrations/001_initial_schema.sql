-- ChargerScore Phase 1 Schema
-- Run this in Supabase SQL Editor

-- Enable PostGIS for geospatial queries
create extension if not exists postgis;

-- ── STATIONS TABLE ────────────────────────────────────────────────────────────
create table if not exists stations (
  id                uuid primary key default gen_random_uuid(),
  external_id       text unique not null,
  name              text not null,
  operator          text,
  area              text,
  town              text,
  city              text,
  address           text,
  lat               double precision not null,
  lng               double precision not null,
  location          geography(point, 4326),
  usage             text default 'PUBLIC',
  status            text default 'UNKNOWN',
  ac_connectors     integer default 0,
  dc_connectors     integer default 0,
  max_kw            double precision default 0,
  connector_types   text[],
  data_age_months   double precision,
  last_verified     timestamptz,
  data_source       text default 'Open Charge Map',
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

-- Spatial index for fast nearby queries
create index if not exists stations_location_idx
  on stations using gist(location);

-- Trigger to auto-populate location from lat/lng
create or replace function stations_set_location()
returns trigger language plpgsql as $$
begin
  new.location := st_point(new.lng, new.lat)::geography;
  return new;
end;
$$;

create trigger stations_location_trigger
  before insert or update on stations
  for each row execute function stations_set_location();

-- ── STATION SCORES TABLE ─────────────────────────────────────────────────────
create table if not exists station_scores (
  id              uuid primary key default gen_random_uuid(),
  station_id      uuid references stations(id) on delete cascade,
  index           integer not null check (index between 0 and 100),
  tier            text not null check (tier in ('TRUSTED','RELIABLE','MIXED','RISKY','UNCLEAR')),
  coverage_score  integer check (coverage_score between 0 and 100),
  uptime_score    integer check (uptime_score between 0 and 100),
  confidence      text check (confidence in ('LOW','MEDIUM','HIGH')),
  score_version   text default '1.0',
  computed_at     timestamptz default now(),
  unique(station_id, score_version)
);

-- ── AREA SUMMARY FUNCTION ────────────────────────────────────────────────────
create or replace function get_area_summary(
  center_lat double precision,
  center_lng double precision,
  radius_km  double precision default 30
)
returns jsonb language plpgsql as $$
declare
  result jsonb;
begin
  select jsonb_build_object(
    'total_stations',     count(*),
    'avg_index',          round(avg(ss.index)::numeric, 1),
    'median_data_age',    round(percentile_cont(0.5) within group (order by s.data_age_months)::numeric, 1),
    'tier_counts',        jsonb_object_agg(ss.tier, tier_count),
    'confidence_counts',  jsonb_object_agg(ss.confidence, conf_count)
  )
  into result
  from stations s
  join station_scores ss on ss.station_id = s.id
  cross join lateral (
    select ss2.tier, count(*) as tier_count
    from station_scores ss2
    join stations s2 on s2.id = ss2.station_id
    where st_dwithin(s2.location, st_point(center_lng, center_lat)::geography, radius_km * 1000)
    group by ss2.tier
  ) tier_agg
  cross join lateral (
    select ss3.confidence, count(*) as conf_count
    from station_scores ss3
    join stations s3 on s3.id = ss3.station_id
    where st_dwithin(s3.location, st_point(center_lng, center_lat)::geography, radius_km * 1000)
    group by ss3.confidence
  ) conf_agg
  where st_dwithin(s.location, st_point(center_lng, center_lat)::geography, radius_km * 1000);

  return result;
end;
$$;

-- ── NEARBY STATIONS FUNCTION ─────────────────────────────────────────────────
create or replace function get_nearby_stations(
  center_lat   double precision,
  center_lng   double precision,
  radius_km    double precision default 30,
  limit_count  integer default 50,
  dc_only      boolean default false,
  min_confidence text default 'LOW'
)
returns table (
  id              uuid,
  external_id     text,
  name            text,
  operator        text,
  city            text,
  town            text,
  address         text,
  lat             double precision,
  lng             double precision,
  ac_connectors   integer,
  dc_connectors   integer,
  max_kw          double precision,
  connector_types text[],
  status          text,
  data_age_months double precision,
  last_verified   timestamptz,
  score_index     integer,
  tier            text,
  coverage_score  integer,
  uptime_score    integer,
  confidence      text,
  distance_km     double precision
) language plpgsql as $$
begin
  return query
  select
    s.id, s.external_id, s.name, s.operator, s.city, s.town, s.address,
    s.lat, s.lng, s.ac_connectors, s.dc_connectors, s.max_kw,
    s.connector_types, s.status, s.data_age_months, s.last_verified,
    ss.index, ss.tier, ss.coverage_score, ss.uptime_score, ss.confidence,
    round((st_distance(s.location, st_point(center_lng, center_lat)::geography) / 1000)::numeric, 2)::double precision
  from stations s
  join station_scores ss on ss.station_id = s.id
  where st_dwithin(s.location, st_point(center_lng, center_lat)::geography, radius_km * 1000)
    and (not dc_only or s.dc_connectors > 0)
    and (
      min_confidence = 'LOW'
      or (min_confidence = 'MEDIUM' and ss.confidence in ('MEDIUM','HIGH'))
      or (min_confidence = 'HIGH' and ss.confidence = 'HIGH')
    )
  order by ss.index desc, distance_km asc
  limit limit_count;
end;
$$;

-- ── RLS POLICIES (read-only public access) ───────────────────────────────────
alter table stations enable row level security;
alter table station_scores enable row level security;

create policy "Public read stations"
  on stations for select using (true);

create policy "Public read scores"
  on station_scores for select using (true);

-- ── UPDATED_AT TRIGGER ───────────────────────────────────────────────────────
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger stations_updated_at
  before update on stations
  for each row execute function update_updated_at();
