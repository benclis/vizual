/**
 * Monitoring & Analytics
 *
 * Sentry  → hata takibi
 * PostHog → kullanıcı davranışı, funnel analizi
 *
 * Kurulum:
 *   npm install @sentry/nextjs posthog-js posthog-node
 *
 * .env.local'e ekle:
 *   NEXT_PUBLIC_SENTRY_DSN=https://...
 *   NEXT_PUBLIC_POSTHOG_KEY=phc_...
 *   NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com
 */

// ─── EVENT TANIMLARI ──────────────────────────────────────────
export const EVENTS = {
  // Kullanıcı akışı
  SIGNUP:             'user_signup',
  LOGIN:              'user_login',

  // Studio akışı
  FILE_UPLOADED:      'file_uploaded',
  SCENE_SELECTED:     'scene_selected',
  PLATFORM_SELECTED:  'platform_selected',
  RENDER_STARTED:     'render_started',
  RENDER_COMPLETED:   'render_completed',
  RENDER_FAILED:      'render_failed',
  IMAGE_DOWNLOADED:   'image_downloaded',

  // Ödeme
  PRICING_PAGE_VIEW:  'pricing_page_view',
  CHECKOUT_STARTED:   'checkout_started',
  CHECKOUT_COMPLETED: 'checkout_completed',

  // Engagement
  VARIANT_GENERATED:  'variant_generated',
  GALLERY_VIEWED:     'gallery_viewed',
} as const

export type EventName = typeof EVENTS[keyof typeof EVENTS]

// ─── CLIENT-SIDE ANALİTİK ─────────────────────────────────────
let posthogClient: any = null

export function getPostHog() {
  if (typeof window === 'undefined') return null
  if (posthogClient) return posthogClient

  // Lazy init — NEXT_PUBLIC_POSTHOG_KEY tanımlıysa başlat
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
  if (!key) return null

  try {
    // posthog-js yüklü değilse sessizce fail
    const posthog = require('posthog-js').default
    posthog.init(key, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com',
      capture_pageview: false, // Next.js router değişikliklerinde manuel capture
      loaded: (ph: any) => {
        if (process.env.NODE_ENV === 'development') ph.debug()
      },
    })
    posthogClient = posthog
  } catch {
    // posthog-js henüz kurulmamış
  }

  return posthogClient
}

/**
 * Event gönder
 * @example track('render_completed', { scene: 'studio_white', platform: 'trendyol' })
 */
export function track(event: EventName, properties?: Record<string, unknown>) {
  const ph = getPostHog()
  if (!ph) return

  try {
    ph.capture(event, properties)
  } catch {
    // analytics hiçbir zaman uygulamayı kırmamalı
  }
}

/**
 * Kullanıcı kimliğini set et (giriş sonrası)
 */
export function identifyUser(userId: string, traits?: Record<string, unknown>) {
  const ph = getPostHog()
  if (!ph) return

  try {
    ph.identify(userId, traits)
  } catch {}
}

/**
 * Giriş çıkış sıfırlama
 */
export function resetAnalytics() {
  const ph = getPostHog()
  if (!ph) return

  try {
    ph.reset()
  } catch {}
}

// ─── SERVER-SIDE HATA TAKIBI ─────────────────────────────────
/**
 * Server-side hatayı Sentry'ye gönder
 * API route'larda try/catch bloklarında kullan
 */
export function captureError(err: unknown, context?: Record<string, unknown>) {
  // Sentry yüklü değilse console'a yaz
  if (process.env.NODE_ENV === 'development') {
    console.error('[Error]', err, context)
    return
  }

  try {
    const Sentry = require('@sentry/nextjs')
    Sentry.captureException(err, { extra: context })
  } catch {
    console.error('[Sentry not configured]', err)
  }
}

// ─── TEMEL METRİK HELPERLERİ ─────────────────────────────────

/**
 * Render tamamlanınca çağır
 */
export function trackRenderCompleted(params: {
  renderId: string
  sceneId: string
  platform: string
  durationMs: number
  colorDrift: number
}) {
  track(EVENTS.RENDER_COMPLETED, {
    render_id:   params.renderId,
    scene:       params.sceneId,
    platform:    params.platform,
    duration_ms: params.durationMs,
    color_drift: params.colorDrift,
    success:     params.colorDrift < 0.2, // %20 altı = başarılı renk kilidi
  })
}

/**
 * Ödeme akışını track et
 */
export function trackCheckout(params: {
  packageId: string
  credits: number
  currency: string
  value: number
}) {
  track(EVENTS.CHECKOUT_STARTED, {
    package:  params.packageId,
    credits:  params.credits,
    currency: params.currency,
    value:    params.value,
  })
}
