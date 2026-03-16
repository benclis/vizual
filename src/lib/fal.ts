/**
 * fal.ai Render Service
 *
 * Stable Diffusion XL + ControlNet ile ürün görseli üretimi
 * Renk kilitleme bu serviste gerçekleşir.
 */

import { getPlatformPreset } from './platforms'
import { buildColorConstrainedPrompt, type ExtractedColors } from './colors'
import type { SceneId, Platform } from '@/types'
import { SCENES } from './scenes'

export interface RenderInput {
  cleaned_image_url: string     // BG kaldırılmış ürün görseli
  scene_id: SceneId
  platform: Platform
  colors: ExtractedColors
  product_hint?: string         // opsiyonel: "mavi denim ceket"
}

export interface RenderOutput {
  output_url: string
  width: number
  height: number
  render_time_ms: number
  model_version: string
}

/**
 * Ana render fonksiyonu
 * fal.ai flux-pro veya stable-diffusion-xl kullanır
 */
export async function renderProduct(
  input: RenderInput
): Promise<RenderOutput> {
  const scene = SCENES[input.scene_id]
  const preset = getPlatformPreset(input.platform)

  // Prompt oluştur
  const productDesc = input.product_hint ?? 'product'
  const basePrompt = scene.prompt_template.replace(
    '{product_description}',
    productDesc
  )

  // Renk kilitleme prompt'u
  const finalPrompt = buildColorConstrainedPrompt(basePrompt, input.colors)

  const startTime = Date.now()

  // fal.ai API çağrısı
  const response = await fetch('https://fal.run/fal-ai/flux/dev', {
    method: 'POST',
    headers: {
      'Authorization': `Key ${process.env.FAL_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt: finalPrompt,
      negative_prompt: scene.negative_prompt,
      image_url: input.cleaned_image_url,  // img2img
      image_size: {
        width: preset.width,
        height: preset.height,
      },
      num_inference_steps: 28,
      guidance_scale: 7.5,
      strength: 0.65,          // 0.6-0.7 arası: ürün şeklini korur, sahneyi değiştirir
      num_images: 1,
      output_format: preset.format,
      // ControlNet — ip-adapter ile ürün tutarlılığı
      controlnets: [
        {
          path: 'fal-ai/controlnet-canny',
          image_url: input.cleaned_image_url,
          conditioning_scale: 0.8,
        }
      ],
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`fal.ai render hatası: ${response.status} — ${err}`)
  }

  const result = await response.json()
  const outputUrl = result.images?.[0]?.url

  if (!outputUrl) {
    throw new Error('fal.ai render sonuç URL\'si boş döndü')
  }

  return {
    output_url: outputUrl,
    width: preset.width,
    height: preset.height,
    render_time_ms: Date.now() - startTime,
    model_version: 'flux-dev-1.0',
  }
}

/**
 * BG Removal — fal.ai rembg
 */
export async function removeBackground(
  image_url: string
): Promise<string> {
  const response = await fetch('https://fal.run/fal-ai/imageutils/rembg', {
    method: 'POST',
    headers: {
      'Authorization': `Key ${process.env.FAL_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ image_url }),
  })

  if (!response.ok) {
    throw new Error(`BG removal hatası: ${response.status}`)
  }

  const result = await response.json()
  const outputUrl = result.image?.url

  if (!outputUrl) throw new Error('BG removal sonuç boş')

  return outputUrl
}
