/**
 * Startup environment validator
 *
 * next.config.ts içinde çağrıl:
 *   import { validateEnv } from './src/lib/env'
 *   validateEnv()
 *
 * Eksik key varsa build sırasında hata verir.
 */

const REQUIRED_SERVER = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'FAL_KEY',
  'STRIPE_SECRET_KEY',
  'STRIPE_WEBHOOK_SECRET',
  'NEXT_PUBLIC_APP_URL',
]

const REQUIRED_CLIENT = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY',
  'NEXT_PUBLIC_APP_URL',
]

export function validateEnv(side: 'server' | 'client' = 'server') {
  const keys    = side === 'server' ? REQUIRED_SERVER : REQUIRED_CLIENT
  const missing = keys.filter(k => !process.env[k])

  if (missing.length > 0) {
    throw new Error(
      `\n\n🔑 Eksik environment variable(s):\n` +
      missing.map(k => `   • ${k}`).join('\n') +
      `\n\n.env.local.example dosyasını .env.local olarak kopyalayıp doldurun.\n`
    )
  }
}

// Type-safe env access
export const env = {
  supabaseUrl:        process.env.NEXT_PUBLIC_SUPABASE_URL!,
  supabaseAnonKey:    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
  falKey:             process.env.FAL_KEY!,
  stripeSecret:       process.env.STRIPE_SECRET_KEY!,
  stripeWebhook:      process.env.STRIPE_WEBHOOK_SECRET!,
  stripePublic:       process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!,
  appUrl:             process.env.NEXT_PUBLIC_APP_URL!,
  posthogKey:         process.env.NEXT_PUBLIC_POSTHOG_KEY,
  sentryDsn:          process.env.NEXT_PUBLIC_SENTRY_DSN,
} as const
