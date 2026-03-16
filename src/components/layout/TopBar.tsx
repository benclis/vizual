'use client'

import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { User } from '@/types'

interface Props {
  user: Pick<User, 'email' | 'full_name' | 'credits' | 'plan'>
}

export default function TopBar({ user }: Props) {
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 h-13 flex items-center justify-between">

        {/* Logo */}
        <Link href="/studio" className="flex items-center gap-2">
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

        {/* Sağ taraf */}
        <div className="flex items-center gap-3">

          {/* Kredi badge */}
          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-full px-3 py-1">
            <div className="w-2 h-2 rounded-full bg-[#5B52E0]" />
            <span className="text-xs font-medium text-gray-700">
              {user.credits} kredi
            </span>
          </div>

          {/* Plan badge */}
          {user.plan !== 'free' && (
            <span className="text-xs font-medium text-[#5B52E0] bg-[#EBE9FF] px-2.5 py-1 rounded-full capitalize">
              {user.plan}
            </span>
          )}

          {/* Kullanıcı menü */}
          <div className="relative group">
            <button className="flex items-center justify-center w-8 h-8 rounded-full bg-[#5B52E0]/10 text-[#5B52E0] text-sm font-semibold hover:bg-[#5B52E0]/20 transition-colors">
              {(user.full_name ?? user.email)[0].toUpperCase()}
            </button>

            {/* Dropdown */}
            <div className="absolute right-0 top-10 w-44 bg-white border border-gray-100 rounded-xl shadow-lg shadow-black/5 py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
              <div className="px-3 py-2 border-b border-gray-50">
                <p className="text-xs font-medium text-gray-800 truncate">{user.full_name ?? 'Kullanıcı'}</p>
                <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
              </div>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 px-3 py-2 text-xs text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Geçmiş renderlar
              </Link>
              <Link
                href="/pricing"
                className="flex items-center gap-2 px-3 py-2 text-xs text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Kredi satın al
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors"
              >
                Çıkış yap
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
