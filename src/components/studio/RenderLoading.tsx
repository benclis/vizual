'use client'

import { cn } from '@/lib/utils'
import type { RenderStep } from '@/hooks/useRender'

interface Props {
  step: RenderStep
  progress: number
}

const STEPS: { id: RenderStep; label: string }[] = [
  { id: 'uploading',        label: 'Yükleniyor'      },
  { id: 'bg_removal',       label: 'BG kaldırılıyor' },
  { id: 'color_analysis',   label: 'Renk analizi'    },
  { id: 'rendering',        label: 'Render'          },
  { id: 'post_processing',  label: 'Son işlemler'    },
]

const STEP_ORDER = STEPS.map(s => s.id)

export default function RenderLoading({ step, progress }: Props) {
  const currentIndex = STEP_ORDER.indexOf(step)

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">

      {/* Spinner */}
      <div className="w-14 h-14 mx-auto mb-5">
        <svg className="animate-spin w-full h-full" viewBox="0 0 56 56">
          <circle
            cx="28" cy="28" r="24"
            fill="none" stroke="#E8E5E0" strokeWidth="3"
          />
          <circle
            cx="28" cy="28" r="24"
            fill="none" stroke="#5B52E0" strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${progress * 1.508} 150.8`}
            strokeDashoffset="37.7"
            style={{ transition: 'stroke-dasharray 0.5s ease' }}
          />
        </svg>
      </div>

      <h3 className="text-[15px] font-medium text-gray-800 mb-1">
        {STEPS.find(s => s.id === step)?.label ?? 'Hazırlanıyor'}…
      </h3>
      <p className="text-sm text-gray-400 mb-6">Birkaç saniye sürecek</p>

      {/* Progress bar */}
      <div className="w-full max-w-xs mx-auto h-1.5 bg-gray-100 rounded-full overflow-hidden mb-5">
        <div
          className="h-full bg-[#5B52E0] rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Step tags */}
      <div className="flex gap-2 flex-wrap justify-center">
        {STEPS.map((s, i) => {
          const isDone   = i < currentIndex
          const isActive = i === currentIndex

          return (
            <span
              key={s.id}
              className={cn(
                'text-xs px-3 py-1 rounded-full border transition-all',
                isDone   && 'bg-green-50 border-green-200 text-green-600',
                isActive && 'bg-[#EBE9FF] border-[#5B52E0]/30 text-[#5B52E0]',
                !isDone && !isActive && 'bg-gray-50 border-gray-100 text-gray-300'
              )}
            >
              {isDone && (
                <svg className="inline w-3 h-3 mr-1" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polyline points="2,6 5,9 10,3"/>
                </svg>
              )}
              {s.label}
            </span>
          )
        })}
      </div>
    </div>
  )
}
