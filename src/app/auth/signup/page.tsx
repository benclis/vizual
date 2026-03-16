'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'

export default function SignupPage() {
  const router = useRouter()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [name, setName]         = useState('')
  const [loading, setLoading]   = useState(false)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 8) {
      toast.error('Şifre en az 8 karakter olmalı')
      return
    }
    setLoading(true)

    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      toast.error(error.message)
      setLoading(false)
      return
    }

    toast.success('Kayıt başarılı! Hesabın aktif, giriş yapabilirsin.')
    router.push('/studio')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F7FA] px-4">
      <div className="w-full max-w-sm">

        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-[#5B52E0] flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="1" width="6" height="6" rx="1.5" fill="white"/>
                <rect x="9" y="1" width="6" height="6" rx="1.5" fill="white"/>
                <rect x="1" y="9" width="6" height="6" rx="1.5" fill="white"/>
                <rect x="9" y="9" width="6" height="6" rx="1.5" fill="white" opacity=".5"/>
              </svg>
            </div>
            <span className="text-xl font-semibold text-[#1A1A2E]">Vizual</span>
          </div>
          <h1 className="text-2xl font-semibold text-[#1A1A2E] mt-4">Ücretsiz başla</h1>
          <p className="text-sm text-gray-500 mt-1">10 ücretsiz kredi ile başla, kredi kartı gerekmez</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <form onSubmit={handleSignup} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Ad soyad</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ahmet Yılmaz"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#5B52E0] focus:ring-2 focus:ring-[#5B52E0]/20 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">E-posta</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="ornek@mail.com"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#5B52E0] focus:ring-2 focus:ring-[#5B52E0]/20 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Şifre</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="En az 8 karakter"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-[#5B52E0] focus:ring-2 focus:ring-[#5B52E0]/20 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#5B52E0] text-white rounded-xl text-sm font-medium hover:bg-[#4A42CC] disabled:opacity-60 disabled:cursor-not-allowed transition-colors mt-2"
            >
              {loading ? 'Hesap oluşturuluyor…' : 'Ücretsiz hesap oluştur'}
            </button>
          </form>

          {/* 10 kredi badge */}
          <div className="mt-4 flex items-center gap-2 p-3 bg-green-50 rounded-xl border border-green-100">
            <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                <polyline points="2,5 4,8 8,2"/>
              </svg>
            </div>
            <p className="text-xs text-green-700">Kayıt olunca <strong>10 ücretsiz render kredisi</strong> otomatik eklenir</p>
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-4">
          Zaten hesabın var mı?{' '}
          <Link href="/auth/login" className="text-[#5B52E0] font-medium hover:underline">
            Giriş yap
          </Link>
        </p>

        <p className="text-center text-xs text-gray-400 mt-3">
          Devam ederek{' '}
          <Link href="/terms" className="underline">Kullanım Koşulları</Link>
          {' '}ve{' '}
          <Link href="/privacy" className="underline">Gizlilik Politikası</Link>
          'nı kabul etmiş olursunuz.
        </p>
      </div>
    </div>
  )
}
