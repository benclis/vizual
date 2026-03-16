'use client'

import { create } from 'zustand'
import type { StudioState, SceneId, Platform, Render } from '@/types'

export const useStudioStore = create<StudioState>((set) => ({
  step: 1,
  setStep: (step) => set({ step }),

  uploadedFile: null,
  uploadedUrl: null,
  cleanedUrl: null,
  setUploadedFile: (file) => set({ uploadedFile: file }),
  setUploadedUrl: (url) => set({ uploadedUrl: url }),
  setCleanedUrl: (url) => set({ cleanedUrl: url }),

  selectedScene: 'studio_white' as SceneId,
  selectedPlatform: 'trendyol' as Platform,
  setSelectedScene: (scene) => set({ selectedScene: scene }),
  setSelectedPlatform: (platform) => set({ selectedPlatform: platform }),

  currentRender: null,
  setCurrentRender: (render: Render | null) => set({ currentRender: render }),

  reset: () =>
    set({
      step: 1,
      uploadedFile: null,
      uploadedUrl: null,
      cleanedUrl: null,
      selectedScene: 'studio_white',
      selectedPlatform: 'trendyol',
      currentRender: null,
    }),
}))
