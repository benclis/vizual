'use client'

import { useStudioStore } from '@/hooks/useStudioStore'
import { useRender } from '@/hooks/useRender'
import TopBar from '@/components/layout/TopBar'
import StepNav from '@/components/studio/StepNav'
import UploadStep from '@/components/studio/UploadStep'
import SceneStep from '@/components/studio/SceneStep'
import ResultStep from '@/components/studio/ResultStep'
import RenderLoading from '@/components/studio/RenderLoading'
import type { User } from '@/types'

interface Props {
  user: Pick<User, 'id' | 'email' | 'full_name' | 'credits' | 'plan' | 'preferred_platform'>
}

export default function StudioShell({ user }: Props) {
  const { step } = useStudioStore()
  const render = useRender()

  const isRendering =
    render.step !== 'idle' &&
    render.step !== 'completed' &&
    render.step !== 'failed'

  return (
    <div className="min-h-screen bg-[#F7F7FA]">
      <TopBar user={user} />

      <div className="max-w-2xl mx-auto px-4 py-6">
        <StepNav currentStep={step} />

        <div className="mt-6">
          {isRendering ? (
            <RenderLoading step={render.step} progress={render.progress} />
          ) : step === 1 ? (
            <UploadStep />
          ) : step === 2 ? (
            <SceneStep onRender={render.startRender} error={render.error} />
          ) : (
            <ResultStep onReset={render.reset} />
          )}
        </div>
      </div>
    </div>
  )
}
