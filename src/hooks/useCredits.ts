'use client'

import { useState, useEffect, useCallback } from 'react'

interface CreditsState {
  credits: number | null
  plan: string | null
  loading: boolean
  refresh: () => Promise<void>
}

export function useCredits(): CreditsState {
  const [credits, setCredits] = useState<number | null>(null)
  const [plan, setPlan]       = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const res  = await fetch('/api/credits')
      const json = await res.json()
      if (json.success) {
        setCredits(json.data.credits)
        setPlan(json.data.plan)
      }
    } catch {
      // sessiz fail
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { credits, plan, loading, refresh }
}
