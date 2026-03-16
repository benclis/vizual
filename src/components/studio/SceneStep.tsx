'use client'

import { useStudioStore } from '@/hooks/useStudioStore'
import { SCENE_LIST } from '@/lib/scenes'
import { PLATFORM_OPTIONS, getPlatformPreset } from '@/lib/platforms'
import { cn } from '@/lib/utils'
import type { SceneId } from '@/types'

interface Props {
  onRender: () => Promise<void>
  error: string | null
}

// Sahne kartı arka plan renkleri
const SCENE_BG: Record<SceneId, string> = {
  studio_white:    'bg-gray-50',
  studio_gray:     'bg-gray-200',
  outdoor_natural: 'bg-green-100',
  premium_dark:    'bg-gray-800',
  minimal_flat:    'bg-white',
  warm_lifestyle:  'bg-orange-50',
}

const SCENE_TEXT: Record<SceneId, string> = {
  studio_white:    'text-gray-400',
  studio_gray:     'text-gray-500',
  outdoor_natural: 'text-green-600',
  premium_dark:    'text-gray-400',
  minimal_flat:    'text-gray-300',
  warm_lifestyle:  'text-orange-300',
}

export default function SceneStep({ onRender, error }: Props) {
  const {
    selectedScene, selectedPlatform,
    setSelectedScene, setSelectedPlatform,
    setStep
  } = useStudioStore()

  const preset = getPlatformPreset(selectedPlatform)

  return (
    <div className="space-y-5">

      {/* Sahne seçimi */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <h2 className="text-sm font-medium text-gray-800 mb-3">Sahne seç</h2>
        <div className="grid grid-cols-3 gap-2.5">
          {SCENE_LIST.map(scene => (
            <button
              key={scene.id}
              onClick={() => setSelectedScene(scene.id)}
              className={cn(
                'rounded-xl overflow-hidden border-2 text-left transition-all hover:-translate-y-0.5',
                selectedScene === scene.id
                  ? 'border-[#5B52E0] shadow-md shadow-[#5B52E0]/20'
                  : 'border-transparent hover:border-gray-200'
              )}
            >
              {/* Thumbnail */}
              <div className={cn('h-20 flex items-center justify-center relative', SCENE_BG[scene.id])}>
                <span className={cn('text-[10px] font-semibold uppercase tracking-wider', SCENE_TEXT[scene.id])}>
                  {scene.id.split('_')[0]}
                </span>
                {selectedScene === scene.id && (
                  <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#5B52E0] flex items-center justify-center">
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                      <polyline points="2,5 4,8 8,2"/>
                    </svg>
                  </div>
                )}
              </div>
              <div className="px-2.5 py-2 bg-white">
                <p className="text-xs font-medium text-gray-800">{scene.name}</p>
                <p className="text-[11px] text-gray-400 mt-0.5">{scene.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Platform seçimi */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium text-gray-800">Platform optimizasyonu</h2>
            <p className="text-xs text-gray-400 mt-0.5">Seçilen platforma göre boyut ve format ayarlanır</p>
          </div>
          <select
            value={selectedPlatform}
            onChange={e => setSelectedPlatform(e.target.value as any)}
            className="text-sm border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-[#5B52E0] bg-gray-50 cursor-pointer"
          >
            {PLATFORM_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Preset detayları */}
        <div className="mt-3 flex gap-2 flex-wrap">
          {[
            `${preset.width}×${preset.height}px`,
            preset.format.toUpperCase(),
            `Kalite: ${preset.quality}%`,
          ].map(tag => (
            <span key={tag} className="text-[11px] bg-[#EBE9FF] text-[#5B52E0] px-2.5 py-1 rounded-full font-medium">
              {tag}
            </span>
          ))}
        </div>

        {/* Platform kuralları */}
        <div className="mt-3 space-y-1">
          {preset.rules.slice(0, 3).map(rule => (
            <div key={rule} className="flex items-start gap-1.5">
              <svg className="w-3 h-3 text-gray-300 mt-0.5 flex-shrink-0" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <polyline points="2,6 5,9 10,3"/>
              </svg>
              <p className="text-[11px] text-gray-400">{rule}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Hata mesajı */}
      {error && (
        <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-100 rounded-xl">
          <svg className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="8" cy="8" r="7"/>
            <line x1="8" y1="5" x2="8" y2="8"/>
            <circle cx="8" cy="11" r="0.5" fill="currentColor"/>
          </svg>
          <p className="text-xs text-red-600">{error}</p>
        </div>
      )}

      {/* Aksiyon butonları */}
      <div className="flex justify-between items-center pt-1">
        <button
          onClick={() => setStep(1)}
          className="flex items-center gap-1.5 px-4 py-2.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M11 7H3M7 3L3 7l4 4"/>
          </svg>
          Geri
        </button>
        <button
          onClick={onRender}
          className="flex items-center gap-2 px-6 py-2.5 bg-[#1A1A2E] text-white rounded-xl text-sm font-medium hover:bg-[#2A2A40] transition-all"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <polygon points="5,3 14,8 5,13"/>
          </svg>
          Render başlat — 1 kredi
        </button>
      </div>
    </div>
  )
}
