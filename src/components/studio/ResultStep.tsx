'use client'

import { useStudioStore } from '@/hooks/useStudioStore'
import { getPlatformPreset } from '@/lib/platforms'
import { SCENES } from '@/lib/scenes'
import Image from 'next/image'
import toast from 'react-hot-toast'

interface Props {
  onReset: () => void
}

export default function ResultStep({ onReset }: Props) {
  const {
    uploadedUrl,
    currentRender,
    selectedScene,
    selectedPlatform,
    setStep,
    reset,
  } = useStudioStore()

  const preset  = getPlatformPreset(selectedPlatform)
  const scene   = SCENES[selectedScene]
  const outputUrl = currentRender?.output_url

  async function handleDownload() {
    if (!outputUrl) return
    try {
      const res  = await fetch(outputUrl)
      const blob = await res.blob()
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href     = url
      a.download = `vizual-${selectedScene}-${preset.id}.${preset.format}`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('İndirme başladı')
    } catch {
      toast.error('İndirme başarısız, yeni sekmede açmayı deneyin')
      window.open(outputUrl, '_blank')
    }
  }

  function handleNewRender() {
    onReset()
    reset()
    setStep(1)
  }

  return (
    <div className="space-y-4">

      {/* Karşılaştırma */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-3 py-2 border-b border-gray-50">
            <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Orijinal</p>
          </div>
          <div className="relative h-56 flex items-center justify-center p-3 bg-gray-50">
            {uploadedUrl && (
              <Image src={uploadedUrl} alt="Orijinal" fill className="object-contain p-3" />
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#5B52E0]/20 overflow-hidden">
          <div className="px-3 py-2 border-b border-gray-50 flex items-center justify-between">
            <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Render</p>
            <span className="text-[10px] font-medium bg-[#5B52E0] text-white px-2 py-0.5 rounded-full">
              {scene.name}
            </span>
          </div>
          <div className="relative h-56 flex items-center justify-center p-3">
            {outputUrl ? (
              <Image src={outputUrl} alt="Render" fill className="object-contain p-3" />
            ) : (
              <div className="text-xs text-gray-300">Yükleniyor…</div>
            )}
          </div>
        </div>
      </div>

      {/* Meta bilgiler */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm font-semibold text-gray-800">{preset.width}×{preset.height}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Boyut (px)</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800 capitalize">{preset.name}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Platform</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800 uppercase">{preset.format}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Format</p>
          </div>
        </div>
      </div>

      {/* Diğer sahneler — varyant önerisi */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-medium text-gray-600">Diğer sahne varyantları</p>
          <button
            onClick={() => setStep(2)}
            className="text-xs text-[#5B52E0] font-medium hover:underline"
          >
            Sahne değiştir →
          </button>
        </div>
        <div className="flex gap-2">
          {['studio_white', 'outdoor_natural', 'premium_dark', 'minimal_flat'].map(sceneId => {
            const BG: Record<string, string> = {
              studio_white: 'bg-gray-50',
              outdoor_natural: 'bg-green-100',
              premium_dark: 'bg-gray-800',
              minimal_flat: 'bg-white border',
            }
            return (
              <button
                key={sceneId}
                onClick={() => setStep(2)}
                className={`w-14 h-14 rounded-xl ${BG[sceneId]} flex-shrink-0 hover:ring-2 hover:ring-[#5B52E0]/30 transition-all`}
                title={SCENES[sceneId as any]?.name}
              />
            )
          })}
          <button
            onClick={() => setStep(2)}
            className="w-14 h-14 rounded-xl bg-[#EBE9FF] flex items-center justify-center flex-shrink-0 hover:bg-[#DDD8FF] transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#5B52E0" strokeWidth="2" strokeLinecap="round">
              <line x1="8" y1="3" x2="8" y2="13"/>
              <line x1="3" y1="8" x2="13" y2="8"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Aksiyon butonları */}
      <div className="flex gap-3">
        <button
          onClick={handleNewRender}
          className="flex-1 py-2.5 border border-gray-200 text-sm text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-colors"
        >
          Yeni görsel
        </button>
        <button
          onClick={handleDownload}
          disabled={!outputUrl}
          className="flex-2 flex-[2] flex items-center justify-center gap-2 py-2.5 bg-[#1A1A2E] text-white rounded-xl text-sm font-medium hover:bg-[#2A2A40] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M7 2v8M3 7l4 4 4-4"/>
            <line x1="2" y1="12" x2="12" y2="12"/>
          </svg>
          İndir ({preset.width}×{preset.height} {preset.format.toUpperCase()})
        </button>
      </div>
    </div>
  )
}
