import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#1A1A2E] text-white flex flex-col">

      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#5B52E0] flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="1" y="1" width="6" height="6" rx="1.5" fill="white"/>
              <rect x="9" y="1" width="6" height="6" rx="1.5" fill="white"/>
              <rect x="1" y="9" width="6" height="6" rx="1.5" fill="white"/>
              <rect x="9" y="9" width="6" height="6" rx="1.5" fill="white" opacity=".5"/>
            </svg>
          </div>
          <span className="text-lg font-semibold">Vizual</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/auth/login" className="text-sm text-gray-400 hover:text-white transition-colors">
            Giriş yap
          </Link>
          <Link
            href="/auth/signup"
            className="text-sm px-4 py-2 bg-[#5B52E0] rounded-xl font-medium hover:bg-[#4A42CC] transition-colors"
          >
            Ücretsiz başla
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 max-w-3xl mx-auto w-full">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#5B52E0]/20 border border-[#5B52E0]/30 rounded-full text-xs text-[#A89DFF] mb-8">
          <div className="w-1.5 h-1.5 rounded-full bg-[#5B52E0] animate-pulse"/>
          Trendyol, Amazon, Shopify için hazır
        </div>

        <h1 className="text-5xl font-bold leading-tight mb-5 text-balance">
          Stüdyo olmadan{' '}
          <span className="text-[#7B72FF]">profesyonel</span>{' '}
          ürün görseli
        </h1>

        <p className="text-lg text-gray-400 mb-10 text-balance max-w-xl">
          Ürün fotoğrafını yükle, sahne seç — AI saniyeler içinde
          platform standartlarında görsel üretir. Stüdyo, fotoğrafçı, düzenleme gerekmez.
        </p>

        <div className="flex items-center gap-4">
          <Link
            href="/auth/signup"
            className="px-7 py-3.5 bg-[#5B52E0] rounded-xl font-medium hover:bg-[#4A42CC] transition-all hover:-translate-y-0.5"
          >
            Ücretsiz dene — 10 kredi
          </Link>
          <Link
            href="/auth/login"
            className="px-7 py-3.5 border border-white/10 rounded-xl font-medium text-gray-300 hover:border-white/20 hover:text-white transition-all"
          >
            Giriş yap
          </Link>
        </div>

        <p className="text-xs text-gray-600 mt-5">Kredi kartı gerekmez</p>
      </main>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 pb-20 grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
        {[
          {
            title: 'Platform presetleri',
            desc: 'Trendyol, Amazon, Shopify kurallarına tek tıkla uyum. Boyut, format, arka plan — otomatik.',
          },
          {
            title: 'Renk kilitleme',
            desc: 'Lacivert ürünün render\'da mor çıkmaması için AI renk analizi ve ControlNet koruma sistemi.',
          },
          {
            title: 'Saniyeler içinde',
            desc: 'Ortalama 10–15 saniye render süresi. 100 ürün için toplu işlem desteği yakında.',
          },
        ].map(feat => (
          <div key={feat.title} className="bg-white/5 border border-white/10 rounded-2xl p-5">
            <h3 className="text-sm font-semibold mb-2">{feat.title}</h3>
            <p className="text-sm text-gray-400 leading-relaxed">{feat.desc}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
