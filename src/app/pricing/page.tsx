'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

type Currency = 'try' | 'usd'

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price_try: 0,
    price_usd: 0,
    credits: 10,
    period: 'ücretsiz',
    features: [
      '10 kredi / ay',
      'Tüm 6 sahne',
      '3 platform preset',
      'Maks 1000×1000px',
    ],
    cta: 'Şimdi başla',
    href: '/auth/signup',
    accent: false,
  },
  {
    id: 'basic',
    name: 'Basic',
    price_try: 149,
    price_usd: 9,
    credits: 100,
    period: 'ay',
    features: [
      '100 kredi / ay',
      'Tüm sahneler',
      'Tüm platformlar',
      '4K çıktı desteği',
      'Render geçmişi',
    ],
    cta: 'Basic\'e geç',
    accent: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price_try: 399,
    price_usd: 24,
    credits: 350,
    period: 'ay',
    features: [
      '350 kredi / ay',
      'Tüm sahneler',
      'Tüm platformlar',
      'Toplu işlem (Faz 2)',
      'Öncelikli render kuyruğu',
      'Ekip onay akışı (Faz 2)',
    ],
    cta: 'Pro\'ya geç',
    accent: true,
    badge: 'Önerilen',
  },
  {
    id: 'business',
    name: 'Business',
    price_try: 999,
    price_usd: 59,
    credits: 1000,
    period: 'ay',
    features: [
      '1000 kredi / ay',
      '5 ekip üyesi',
      'API erişimi (Faz 3)',
      'White label (Faz 3)',
      'Öncelikli destek',
    ],
    cta: 'Business\'a geç',
    accent: false,
  },
]

const PACKAGES = [
  { id: 'pack_50',  credits: 50,  price_try: 49,  price_usd: 2.99, label: 'Başlangıç Paketi' },
  { id: 'pack_200', credits: 200, price_try: 149, price_usd: 8.99, label: 'Standart Paket',   popular: true },
  { id: 'pack_500', credits: 500, price_try: 299, price_usd: 17.99, label: 'Büyük Paket' },
]

export default function PricingPage() {
  const router = useRouter()
  const [currency, setCurrency] = useState<Currency>('try')
  const [loading, setLoading]   = useState<string | null>(null)

  async function buyCredits(packageId: string) {
    setLoading(packageId)
    try {
      const res  = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ package_id: packageId, currency }),
      })
      const json = await res.json()

      if (json.error === 'Unauthorized') {
        router.push('/auth/login?redirect=/pricing')
        return
      }

      if (!json.success) throw new Error(json.error)

      window.location.href = json.data.checkout_url
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ödeme başlatılamadı')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7FA]">

      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#5B52E0] flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="1" width="6" height="6" rx="1.5" fill="white"/>
                <rect x="9" y="1" width="6" height="6" rx="1.5" fill="white"/>
                <rect x="1" y="9" width="6" height="6" rx="1.5" fill="white"/>
                <rect x="9" y="9" width="6" height="6" rx="1.5" fill="white" opacity=".5"/>
              </svg>
            </div>
            <span className="text-[15px] font-semibold text-[#1A1A2E]">Vizual</span>
          </Link>
          <Link href="/studio" className="text-sm text-[#5B52E0] font-medium hover:underline">
            Stüdyoya dön
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-12">

        {/* Başlık */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-[#1A1A2E] mb-3">Planlar ve Fiyatlar</h1>
          <p className="text-gray-500 mb-6">Her ölçeğe uygun. Dilediğinde yükselt veya düşür.</p>

          {/* Para birimi toggle */}
          <div className="inline-flex items-center gap-1 bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setCurrency('try')}
              className={cn(
                'px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
                currency === 'try' ? 'bg-white text-[#1A1A2E] shadow-sm' : 'text-gray-400'
              )}
            >
              ₺ TRY
            </button>
            <button
              onClick={() => setCurrency('usd')}
              className={cn(
                'px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
                currency === 'usd' ? 'bg-white text-[#1A1A2E] shadow-sm' : 'text-gray-400'
              )}
            >
              $ USD
            </button>
          </div>
        </div>

        {/* Plan kartları */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-14">
          {PLANS.map(plan => (
            <div
              key={plan.id}
              className={cn(
                'bg-white rounded-2xl border p-5 flex flex-col relative',
                plan.accent
                  ? 'border-[#5B52E0] ring-2 ring-[#5B52E0]/20'
                  : 'border-gray-100'
              )}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="text-[11px] font-semibold bg-[#5B52E0] text-white px-3 py-1 rounded-full">
                    {plan.badge}
                  </span>
                </div>
              )}

              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-800 mb-3">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-[#1A1A2E]">
                    {plan.price_try === 0
                      ? 'Ücretsiz'
                      : currency === 'try'
                      ? `₺${plan.price_try}`
                      : `$${plan.price_usd}`
                    }
                  </span>
                  {plan.price_try > 0 && (
                    <span className="text-xs text-gray-400">/ {plan.period}</span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-1">{plan.credits} kredi / ay</p>
              </div>

              <ul className="space-y-2 flex-1 mb-5">
                {plan.features.map(feat => (
                  <li key={feat} className="flex items-start gap-2">
                    <svg className="w-3.5 h-3.5 text-green-500 flex-shrink-0 mt-0.5" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <polyline points="2,6 5,9 10,3"/>
                    </svg>
                    <span className="text-xs text-gray-500">{feat}</span>
                  </li>
                ))}
              </ul>

              {plan.href ? (
                <Link
                  href={plan.href}
                  className={cn(
                    'block text-center py-2.5 rounded-xl text-sm font-medium transition-all',
                    plan.accent
                      ? 'bg-[#5B52E0] text-white hover:bg-[#4A42CC]'
                      : 'border border-gray-200 text-gray-600 hover:border-[#5B52E0]/40 hover:text-[#5B52E0]'
                  )}
                >
                  {plan.cta}
                </Link>
              ) : (
                <button
                  className={cn(
                    'py-2.5 rounded-xl text-sm font-medium transition-all',
                    plan.accent
                      ? 'bg-[#5B52E0] text-white hover:bg-[#4A42CC]'
                      : 'border border-gray-200 text-gray-600 hover:border-[#5B52E0]/40 hover:text-[#5B52E0]'
                  )}
                >
                  {plan.cta}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Kredi paketleri */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-[#1A1A2E] mb-1">Kredi Paketleri</h2>
          <p className="text-sm text-gray-400 mb-6">Abonelik olmadan tek seferlik kredi satın al. Süresi dolmaz.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PACKAGES.map(pkg => (
              <div
                key={pkg.id}
                className={cn(
                  'bg-white rounded-2xl border p-5 relative',
                  pkg.popular ? 'border-[#5B52E0]/30' : 'border-gray-100'
                )}
              >
                {pkg.popular && (
                  <div className="absolute -top-3 left-5">
                    <span className="text-[11px] font-semibold bg-green-500 text-white px-3 py-1 rounded-full">
                      En çok tercih edilen
                    </span>
                  </div>
                )}

                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">{pkg.label}</p>
                    <p className="text-2xl font-bold text-[#1A1A2E]">
                      {currency === 'try' ? `₺${pkg.price_try}` : `$${pkg.price_usd}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-[#5B52E0]">{pkg.credits}</p>
                    <p className="text-xs text-gray-400">kredi</p>
                  </div>
                </div>

                <p className="text-xs text-gray-400 mb-4">
                  Kredi başına{' '}
                  <span className="font-medium text-gray-600">
                    {currency === 'try'
                      ? `₺${(pkg.price_try / pkg.credits).toFixed(2)}`
                      : `$${(pkg.price_usd / pkg.credits).toFixed(3)}`
                    }
                  </span>
                </p>

                <button
                  onClick={() => buyCredits(pkg.id)}
                  disabled={loading === pkg.id}
                  className={cn(
                    'w-full py-2.5 rounded-xl text-sm font-medium transition-all',
                    pkg.popular
                      ? 'bg-[#5B52E0] text-white hover:bg-[#4A42CC]'
                      : 'border border-gray-200 text-gray-600 hover:border-[#5B52E0]/40 hover:text-[#5B52E0]',
                    loading === pkg.id && 'opacity-60 cursor-not-allowed'
                  )}
                >
                  {loading === pkg.id ? 'Yönlendiriliyor…' : 'Satın al'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* SSS */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">Sıkça Sorulan Sorular</h3>
          <div className="space-y-4">
            {[
              {
                q: 'Kredi ne zaman sona erer?',
                a: 'Satın alınan kredi paketleri sona ermez. Abonelik kredileri ise her ay yenilenir.',
              },
              {
                q: 'Render başarısız olursa kredi iade edilir mi?',
                a: 'Evet. Hatalı sonuçlanan renderlarda kredi otomatik iade edilir.',
              },
              {
                q: 'Türk kredi kartıyla ödeme yapabilir miyim?',
                a: 'Evet. Stripe üzerinden tüm Türkiye\'de geçerli kart tipleri desteklenmektedir.',
              },
            ].map(faq => (
              <div key={faq.q}>
                <p className="text-sm font-medium text-gray-700 mb-1">{faq.q}</p>
                <p className="text-sm text-gray-400">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
