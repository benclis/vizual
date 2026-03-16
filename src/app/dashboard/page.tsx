import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import type { Render } from '@/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('users')
    .select('credits, plan, full_name')
    .eq('id', user.id)
    .single()

  const { data: renders } = await supabase
    .from('renders')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50)

  const completedRenders = (renders ?? []).filter((r: Render) => r.status === 'completed')
  const totalCreditsUsed = (renders ?? []).reduce((sum: number, r: Render) => sum + r.credits_used, 0)

  return (
    <div className="min-h-screen bg-[#F7F7FA]">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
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
          <Link
            href="/studio"
            className="flex items-center gap-2 px-4 py-2 bg-[#5B52E0] text-white text-sm rounded-xl font-medium hover:bg-[#4A42CC] transition-colors"
          >
            Yeni render
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Toplam render', value: renders?.length ?? 0 },
            { label: 'Tamamlanan', value: completedRenders.length },
            { label: 'Kalan kredi', value: profile?.credits ?? 0 },
          ].map(stat => (
            <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-4">
              <p className="text-2xl font-semibold text-[#1A1A2E]">{stat.value}</p>
              <p className="text-xs text-gray-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Render grid */}
        <h2 className="text-sm font-medium text-gray-600 mb-4">Render geçmişi</h2>

        {completedRenders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <p className="text-gray-400 text-sm mb-4">Henüz tamamlanan render yok</p>
            <Link
              href="/studio"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#5B52E0] text-white text-sm rounded-xl font-medium"
            >
              İlk renderi başlat
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {completedRenders.map((render: Render) => (
              <div
                key={render.id}
                className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-[#5B52E0]/30 transition-all group"
              >
                {/* Görsel */}
                <div className="relative h-40 bg-gray-50">
                  {render.output_url && (
                    <Image
                      src={render.output_url}
                      alt="Render"
                      fill
                      className="object-contain p-2"
                    />
                  )}
                </div>
                {/* Meta */}
                <div className="p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-medium text-[#5B52E0] bg-[#EBE9FF] px-2 py-0.5 rounded-full capitalize">
                      {render.platform}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {new Date(render.created_at).toLocaleDateString('tr-TR')}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 capitalize">{render.scene_id.replace(/_/g, ' ')}</p>

                  {/* İndir butonu */}
                  {render.output_url && (
                    <a
                      href={render.output_url}
                      download
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 w-full flex items-center justify-center gap-1.5 py-1.5 border border-gray-200 rounded-lg text-[11px] text-gray-500 hover:border-[#5B52E0]/40 hover:text-[#5B52E0] transition-colors"
                    >
                      <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M6 2v6M3 6l3 3 3-3"/>
                        <line x1="2" y1="10" x2="10" y2="10"/>
                      </svg>
                      İndir
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
