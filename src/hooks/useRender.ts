'use client'

import { useState, useCallback, useRef } from 'react'
import { useStudioStore } from './useStudioStore'
import { extractColorsBrowser } from '@/lib/colors'
import type { RenderStatus } from '@/types'

export type RenderStep =
  | 'idle'
  | 'uploading'
  | 'bg_removal'
  | 'color_analysis'
  | 'rendering'
  | 'post_processing'
  | 'completed'
  | 'failed'

export interface UseRenderReturn {
  step: RenderStep
  progress: number          // 0-100
  error: string | null
  startRender: () => Promise<void>
  reset: () => void
}

const STEP_PROGRESS: Record<RenderStep, number> = {
  idle: 0,
  uploading: 10,
  bg_removal: 30,
  color_analysis: 50,
  rendering: 75,
  post_processing: 90,
  completed: 100,
  failed: 0,
}

const POLL_INTERVAL_MS = 2000
const MAX_POLL_ATTEMPTS = 60  // 2 dakika timeout

export function useRender(): UseRenderReturn {
  const [step, setStep] = useState<RenderStep>('idle')
  const [error, setError] = useState<string | null>(null)
  const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const {
    uploadedFile,
    uploadedUrl,
    cleanedUrl,
    selectedScene,
    selectedPlatform,
    setUploadedUrl,
    setCleanedUrl,
    setCurrentRender,
    setStep: setStudioStep,
  } = useStudioStore()

  const reset = useCallback(() => {
    if (pollRef.current) clearTimeout(pollRef.current)
    setStep('idle')
    setError(null)
  }, [])

  const pollRenderStatus = useCallback(
    async (renderId: string, attempt = 0): Promise<void> => {
      if (attempt >= MAX_POLL_ATTEMPTS) {
        setStep('failed')
        setError('Render zaman aşımına uğradı. Lütfen tekrar deneyin.')
        return
      }

      const res = await fetch(`/api/render/${renderId}`)
      const json = await res.json()
      const renderData = json.data

      if (!renderData) {
        setStep('failed')
        setError('Render verisi alınamadı.')
        return
      }

      const status: RenderStatus = renderData.status

      // Map server status → client step
      const statusMap: Partial<Record<RenderStatus, RenderStep>> = {
        queued: 'rendering',
        bg_removal: 'bg_removal',
        color_analysis: 'color_analysis',
        rendering: 'rendering',
        post_processing: 'post_processing',
        completed: 'completed',
        failed: 'failed',
      }
      setStep(statusMap[status] ?? 'rendering')

      if (status === 'completed') {
        setCurrentRender(renderData)
        setStudioStep(3)
        return
      }

      if (status === 'failed') {
        setError(renderData.error_message ?? 'Render başarısız.')
        return
      }

      // Devam eden render — tekrar sorgula
      pollRef.current = setTimeout(
        () => pollRenderStatus(renderId, attempt + 1),
        POLL_INTERVAL_MS
      )
    },
    [setCurrentRender, setStudioStep]
  )

  const startRender = useCallback(async () => {
    if (!uploadedFile && !uploadedUrl) {
      setError('Lütfen önce bir görsel yükleyin.')
      return
    }

    setError(null)

    try {
      // 1. Upload (henüz URL yoksa)
      let imageUrl = uploadedUrl
      if (!imageUrl && uploadedFile) {
        setStep('uploading')
        const form = new FormData()
        form.append('file', uploadedFile)

        const upRes = await fetch('/api/upload', { method: 'POST', body: form })
        const upJson = await upRes.json()

        if (!upJson.success) throw new Error(upJson.error ?? 'Yükleme başarısız')

        imageUrl = upJson.data.url
        setUploadedUrl(imageUrl)
      }

      // 2. Renk çıkarma (client-side, hızlı)
      setStep('color_analysis')
      let colors = { dominant: '#888888', palette: [] as string[], is_colorful: false }
      try {
        const extracted = await extractColorsBrowser(imageUrl!)
        colors = extracted
      } catch {
        // Renk çıkarma başarısız olursa devam et
        console.warn('Renk çıkarma başarısız, default değerler kullanılıyor')
      }

      // 3. Render başlat
      setStep('rendering')
      const renderRes = await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_url: imageUrl,
          scene_id: selectedScene,
          platform: selectedPlatform,
          dominant_colors: colors.palette,
          is_colorful: colors.is_colorful,
        }),
      })

      const renderJson = await renderRes.json()
      if (!renderJson.success) throw new Error(renderJson.error ?? 'Render başlatılamadı')

      const renderId = renderJson.data.render_id

      // 4. Polling başlat
      await pollRenderStatus(renderId)
    } catch (err) {
      setStep('failed')
      setError(err instanceof Error ? err.message : 'Beklenmedik hata')
    }
  }, [
    uploadedFile,
    uploadedUrl,
    selectedScene,
    selectedPlatform,
    setUploadedUrl,
    pollRenderStatus,
  ])

  return {
    step,
    progress: STEP_PROGRESS[step],
    error,
    startRender,
    reset,
  }
}
