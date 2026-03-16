// ─── KULLANICI ─────────────────────────────────────────────────────────
export type Plan = 'free' | 'basic' | 'pro' | 'business'

export interface User {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  plan: Plan
  credits: number
  preferred_platform: Platform
  created_at: string
}

// ─── PLATFORM ──────────────────────────────────────────────────────────
export type Platform =
  | 'trendyol'
  | 'hepsiburada'
  | 'amazon'
  | 'shopify'
  | 'general'

export interface PlatformPreset {
  id: Platform
  name: string
  width: number
  height: number
  format: 'jpg' | 'png' | 'webp'
  quality: number        // 1-100
  bg_color: string       // hex
  min_product_area: number  // % of image the product must occupy
  rules: string[]        // human-readable rules
}

// ─── SAHNE ─────────────────────────────────────────────────────────────
export type SceneId =
  | 'studio_white'
  | 'studio_gray'
  | 'outdoor_natural'
  | 'premium_dark'
  | 'minimal_flat'
  | 'warm_lifestyle'

export interface Scene {
  id: SceneId
  name: string
  description: string
  thumbnail_url: string
  prompt_template: string  // {product_description} placeholder'ı içerir
  negative_prompt: string
  tier: 'free' | 'pro'
  is_active: boolean
}

// ─── RENDER ────────────────────────────────────────────────────────────
export type RenderStatus =
  | 'queued'
  | 'bg_removal'
  | 'color_analysis'
  | 'rendering'
  | 'post_processing'
  | 'completed'
  | 'failed'

export interface Render {
  id: string
  user_id: string
  input_url: string           // orijinal yüklenen görsel
  cleaned_url: string | null  // BG kaldırılmış
  output_url: string | null   // final render
  scene_id: SceneId
  platform: Platform
  status: RenderStatus
  dominant_colors: string[]   // hex array ["#1A2B3C", ...]
  credits_used: number
  error_message: string | null
  metadata: RenderMetadata | null
  created_at: string
  completed_at: string | null
}

export interface RenderMetadata {
  width: number
  height: number
  format: string
  file_size_bytes: number
  render_time_ms: number
  model_version: string
  color_drift_score: number  // 0-1, düşük = iyi
}

// ─── UPLOAD ────────────────────────────────────────────────────────────
export interface UploadResult {
  url: string
  path: string
  size: number
  type: string
}

// ─── KREDİ ─────────────────────────────────────────────────────────────
export type CreditTransactionType =
  | 'purchase'
  | 'render_use'
  | 'refund'
  | 'bonus'
  | 'subscription_grant'

export interface CreditTransaction {
  id: string
  user_id: string
  type: CreditTransactionType
  amount: number        // pozitif = ekleme, negatif = kullanım
  render_id: string | null
  stripe_payment_id: string | null
  note: string | null
  created_at: string
}

// ─── API RESPONSE ───────────────────────────────────────────────────────
export interface ApiResponse<T = void> {
  data: T | null
  error: string | null
  success: boolean
}

// ─── STUDIO STATE (Zustand) ─────────────────────────────────────────────
export interface StudioState {
  // Adım
  step: 1 | 2 | 3
  setStep: (step: 1 | 2 | 3) => void

  // Upload
  uploadedFile: File | null
  uploadedUrl: string | null
  cleanedUrl: string | null
  setUploadedFile: (file: File | null) => void
  setUploadedUrl: (url: string | null) => void
  setCleanedUrl: (url: string | null) => void

  // Sahne & Platform
  selectedScene: SceneId
  selectedPlatform: Platform
  setSelectedScene: (scene: SceneId) => void
  setSelectedPlatform: (platform: Platform) => void

  // Render
  currentRender: Render | null
  setCurrentRender: (render: Render | null) => void

  // Reset
  reset: () => void
}
