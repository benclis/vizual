-- ============================================================
-- VIZUAL — Migration v2
-- Stripe müşteri ID güncelleme politikası
-- Render metadata index ekleme
-- ============================================================

-- renders tablosuna metadata index
create index if not exists idx_renders_metadata
  on public.renders using gin (metadata);

-- credits_log tablosuna type index
create index if not exists idx_credits_type
  on public.credits_log(type);

-- Stripe customer update politikası
create policy "users_update_stripe" on public.users
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

-- Render başarı oranı view (analytics için)
create or replace view public.render_stats as
select
  user_id,
  count(*)                                                   as total_renders,
  count(*) filter (where status = 'completed')               as completed,
  count(*) filter (where status = 'failed')                  as failed,
  round(
    count(*) filter (where status = 'completed')::numeric /
    nullif(count(*), 0) * 100, 1
  )                                                          as success_rate,
  avg(
    extract(epoch from (completed_at - created_at)) * 1000
  ) filter (where status = 'completed')                      as avg_render_ms,
  sum(credits_used)                                          as total_credits_used
from public.renders
group by user_id;

-- View için RLS: kullanıcı kendi istatistiklerini görebilir
create policy "render_stats_own" on public.renders
  for select using (auth.uid() = user_id);
