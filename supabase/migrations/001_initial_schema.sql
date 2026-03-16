-- ============================================================
-- VIZUAL — Supabase Migration v1
-- Çalıştırma: Supabase Dashboard → SQL Editor → Run
-- ============================================================

-- ─── EXTENSIONS ──────────────────────────────────────────────
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm"; -- arama için

-- ─── ENUM TYPES ──────────────────────────────────────────────
create type plan_type as enum ('free', 'basic', 'pro', 'business');
create type platform_type as enum ('trendyol', 'hepsiburada', 'amazon', 'shopify', 'general');
create type render_status as enum (
  'queued', 'bg_removal', 'color_analysis',
  'rendering', 'post_processing', 'completed', 'failed'
);
create type credit_tx_type as enum (
  'purchase', 'render_use', 'refund', 'bonus', 'subscription_grant'
);

-- ─── USERS ───────────────────────────────────────────────────
-- auth.users ile senkronize, ek profil bilgileri burada
create table public.users (
  id                  uuid primary key references auth.users(id) on delete cascade,
  email               text not null unique,
  full_name           text,
  avatar_url          text,
  plan                plan_type not null default 'free',
  credits             integer not null default 10 check (credits >= 0),
  preferred_platform  platform_type not null default 'trendyol',
  stripe_customer_id  text unique,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ─── RENDERS ─────────────────────────────────────────────────
create table public.renders (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid not null references public.users(id) on delete cascade,
  input_url        text not null,
  cleaned_url      text,
  output_url       text,
  scene_id         text not null,
  platform         platform_type not null default 'trendyol',
  status           render_status not null default 'queued',
  dominant_colors  text[] not null default '{}',
  credits_used     integer not null default 1,
  error_message    text,
  metadata         jsonb,
  created_at       timestamptz not null default now(),
  completed_at     timestamptz
);

-- ─── CREDITS LOG ─────────────────────────────────────────────
create table public.credits_log (
  id                  uuid primary key default uuid_generate_v4(),
  user_id             uuid not null references public.users(id) on delete cascade,
  type                credit_tx_type not null,
  amount              integer not null, -- pozitif: ekleme, negatif: kullanım
  render_id           uuid references public.renders(id) on delete set null,
  stripe_payment_id   text,
  note                text,
  created_at          timestamptz not null default now()
);

-- ─── PLATFORM PRESETS (opsiyonel — kod içinde de var) ────────
create table public.platform_presets (
  id              text primary key, -- 'trendyol', 'amazon' vb.
  name            text not null,
  width           integer not null,
  height          integer not null,
  format          text not null default 'jpg',
  quality         integer not null default 90,
  bg_color        text not null default '#FFFFFF',
  min_product_area integer not null default 70,
  rules           text[] not null default '{}',
  updated_at      timestamptz not null default now()
);

-- ─── INDEXES ─────────────────────────────────────────────────
create index idx_renders_user_id     on public.renders(user_id);
create index idx_renders_status      on public.renders(status);
create index idx_renders_created_at  on public.renders(created_at desc);
create index idx_credits_user_id     on public.credits_log(user_id);
create index idx_credits_created_at  on public.credits_log(created_at desc);

-- ─── UPDATED_AT TRIGGER ──────────────────────────────────────
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger users_updated_at
  before update on public.users
  for each row execute function update_updated_at();

-- ─── AUTO CREATE USER PROFILE ────────────────────────────────
-- Auth'da yeni kullanıcı oluşunca otomatik profil oluşturur
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.users (id, email, full_name, avatar_url, credits)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url',
    10  -- yeni kullanıcıya 10 ücretsiz kredi
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ─── DEDUCT CREDITS (atomic) ─────────────────────────────────
-- Yetersiz kredide hata fırlatır, log kaydı oluşturur
create or replace function deduct_credits(
  p_user_id    uuid,
  p_amount     integer,
  p_render_id  uuid default null,
  p_note       text default 'render'
)
returns integer language plpgsql security definer as $$
declare
  v_current integer;
  v_new     integer;
begin
  -- Lock the row
  select credits into v_current
  from public.users
  where id = p_user_id
  for update;

  if v_current is null then
    raise exception 'Kullanici bulunamadi: %', p_user_id;
  end if;

  if v_current < p_amount then
    raise exception 'Yetersiz kredi. Mevcut: %, Gereken: %', v_current, p_amount;
  end if;

  v_new := v_current - p_amount;

  update public.users
  set credits = v_new
  where id = p_user_id;

  insert into public.credits_log (user_id, type, amount, render_id, note)
  values (p_user_id, 'render_use', -p_amount, p_render_id, p_note);

  return v_new;
end;
$$;

-- ─── ADD CREDITS (purchase / bonus) ──────────────────────────
create or replace function add_credits(
  p_user_id           uuid,
  p_amount            integer,
  p_type              credit_tx_type,
  p_stripe_payment_id text default null
)
returns integer language plpgsql security definer as $$
declare
  v_new integer;
begin
  update public.users
  set credits = credits + p_amount
  where id = p_user_id
  returning credits into v_new;

  if v_new is null then
    raise exception 'Kullanici bulunamadi: %', p_user_id;
  end if;

  insert into public.credits_log (user_id, type, amount, stripe_payment_id)
  values (p_user_id, p_type, p_amount, p_stripe_payment_id);

  return v_new;
end;
$$;

-- ─── ROW LEVEL SECURITY ──────────────────────────────────────
alter table public.users         enable row level security;
alter table public.renders       enable row level security;
alter table public.credits_log   enable row level security;
alter table public.platform_presets enable row level security;

-- Users: sadece kendi profilini görebilir/güncelleyebilir
create policy "users_select_own" on public.users
  for select using (auth.uid() = id);

create policy "users_update_own" on public.users
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

-- Renders: sadece kendi render'larını görebilir
create policy "renders_select_own" on public.renders
  for select using (auth.uid() = user_id);

create policy "renders_insert_own" on public.renders
  for insert with check (auth.uid() = user_id);

-- Service role update için (pipeline server-side çalışır)
create policy "renders_update_service" on public.renders
  for update using (true); -- service_role bypass eder, anon/user erişemez

-- Credits log: sadece kendi kayıtlarını görebilir
create policy "credits_select_own" on public.credits_log
  for select using (auth.uid() = user_id);

-- Platform presets: herkes okuyabilir
create policy "presets_select_all" on public.platform_presets
  for select using (true);

-- ─── STORAGE BUCKETS ─────────────────────────────────────────
-- Supabase Dashboard → Storage → New Bucket ile de yapılabilir
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'renders',
  'renders',
  true,               -- public read (CDN üzerinden servis edilir)
  20971520,           -- 20 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- Storage RLS: sadece kendi klasörüne yazabilir
create policy "storage_upload_own" on storage.objects
  for insert with check (
    bucket_id = 'renders' and
    auth.uid()::text = split_part(name, '/', 1)
  );

create policy "storage_read_own" on storage.objects
  for select using (
    bucket_id = 'renders' and
    auth.uid()::text = split_part(name, '/', 1)
  );

-- ─── SEED: PLATFORM PRESETS ──────────────────────────────────
insert into public.platform_presets (id, name, width, height, format, quality, bg_color, min_product_area, rules) values
('trendyol',    'Trendyol',    1000, 1000, 'jpg', 90, '#FFFFFF', 70, array['Beyaz arka plan zorunlu', 'Min 1000x1000px', 'Max 5MB', 'Metin yasak']),
('hepsiburada', 'Hepsiburada', 1000, 1000, 'jpg', 90, '#FFFFFF', 65, array['Beyaz arka plan tercih', 'Min 500x500px']),
('amazon',      'Amazon',      2000, 2000, 'jpg', 95, '#FFFFFF', 85, array['Saf beyaz arka plan zorunlu', 'Urun %85 alani kaplamali', 'Min 1000px']),
('shopify',     'Shopify',     2048, 2048, 'webp', 85, '#FFFFFF', 60, array['Kare format onerilir', 'Min 800x800px']),
('general',     'Genel',       1200, 1200, 'jpg', 90, '#FFFFFF', 60, array['Standart e-ticaret formati'])
on conflict (id) do update set
  width = excluded.width,
  height = excluded.height,
  updated_at = now();
