'use client'

import { useStudioStore } from '@/hooks/useStudioStore'
import { cn } from '@/lib/utils'

interface Props {
  currentStep: 1 | 2 | 3
}

const STEPS = [
  { n: 1, label: 'Yükle' },
  { n: 2, label: 'Sahne' },
  { n: 3, label: 'Sonuç' },
] as const

export default function StepNav({ currentStep }: Props) {
  const { uploadedUrl, setStep } = useStudioStore()

  function handleClick(n: 1 | 2 | 3) {
    if (n === 1) setStep(1)
    if (n === 2 && uploadedUrl) setStep(2)
  }

  return (
    <nav className="flex items-center justify-center gap-0">
      {STEPS.map(({ n, label }, i) => {
        const isDone   = n < currentStep
        const isActive = n === currentStep

        return (
          <div key={n} className="flex items-center gap-0">
            <button
              onClick={() => handleClick(n as 1 | 2 | 3)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all',
                isActive && 'bg-[#EBE9FF] text-[#5B52E0] font-medium',
                isDone  && 'text-green-600 cursor-pointer hover:bg-green-50',
                !isActive && !isDone && 'text-gray-400 cursor-default'
              )}
            >
              <span className={cn(
                'w-5 h-5 rounded-full flex items-center justify-center text-xs font-semibold border',
                isActive && 'border-[#5B52E0] text-[#5B52E0]',
                isDone  && 'border-green-500 bg-green-500 text-white',
                !isActive && !isDone && 'border-gray-200 text-gray-400'
              )}>
                {isDone ? (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <polyline points="2,5 4,8 8,2"/>
                  </svg>
                ) : n}
              </span>
              {label}
            </button>

            {i < STEPS.length - 1 && (
              <div className="w-8 h-px bg-gray-200 mx-1" />
            )}
          </div>
        )
      })}
    </nav>
  )
}
