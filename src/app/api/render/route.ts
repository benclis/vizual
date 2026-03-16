import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { removeBackground, renderProduct } from '@/lib/fal'
import { useCredits, CREDIT_COSTS } from '@/lib/credits'
import { getPlatformPreset } from '@/lib/platforms'
import { z } from 'zod'
import type { RenderStatus } from '@/types'

const RenderRequestSchema = z.object({
  image_url: z.string().url(),
  scene_id: z.enum([
    'studio_white', 'studio_gray', 'outdoor_natural',
    'premium_dark', 'minimal_flat', 'warm_lifestyle',
  ]),
  platform: z.enum(['trendyol', 'hepsiburada', 'amazon', 'shopify', 'general']),
  dominant_colors: z.array(z.string()).default([]),
  is_colorful: z.boolean().default(true),
  product_hint: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const serviceSupabase = await createServiceClient()

  try {
    // Auth
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Body parse & validate
    const body = await req.json()
    const parsed = RenderRequestSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Geçersiz istek: ' + parsed.error.message },
        { status: 400 }
      )
    }

    const { image_url, scene_id, platform, dominant_colors, is_colorful, product_hint } = parsed.data
    const creditCost = CREDIT_COSTS.render_standard

    // Render kaydı oluştur (status: queued)
    const { data: renderRecord, error: createError } = await serviceSupabase
      .from('renders')
      .insert({
        user_id: user.id,
        input_url: image_url,
        scene_id,
        platform,
        status: 'queued' as RenderStatus,
        dominant_colors,
        credits_used: creditCost,
      })
      .select()
      .single()

    if (createError || !renderRecord) {
      return NextResponse.json({ error: 'Render kaydı oluşturulamadı' }, { status: 500 })
    }

    const renderId = renderRecord.id

    // Pipeline'ı arka planda başlat (response'u bekletmeden)
    // Production'da bu bir queue worker'a (Inngest/BullMQ) taşınır
    runPipeline({
      renderId,
      userId: user.id,
      imageUrl: image_url,
      sceneId: scene_id,
      platform,
      colors: { dominant: dominant_colors[0] ?? '#888888', palette: dominant_colors, is_colorful },
      productHint: product_hint,
      creditCost,
    }).catch(err => {
      console.error(`Pipeline hatası (render ${renderId}):`, err)
      updateRenderStatus(renderId, 'failed', err.message)
    })

    return NextResponse.json({
      success: true,
      data: { render_id: renderId },
    })
  } catch (err) {
    console.error('Render route error:', err)
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 })
  }
}

// ─── PIPELINE ──────────────────────────────────────────────────────────

async function runPipeline(params: {
  renderId: string
  userId: string
  imageUrl: string
  sceneId: string
  platform: string
  colors: { dominant: string; palette: string[]; is_colorful: boolean }
  productHint?: string
  creditCost: number
}) {
  const { renderId, userId, imageUrl, sceneId, platform, colors, productHint, creditCost } = params

  // 1. BG Removal
  await updateRenderStatus(renderId, 'bg_removal')
  const cleanedUrl = await removeBackground(imageUrl)
  await updateRenderField(renderId, { cleaned_url: cleanedUrl })

  // 2. Krediyi düş (sadece başarılı BG removal sonrası)
  await updateRenderStatus(renderId, 'color_analysis')
  await useCredits(userId, creditCost, renderId, `render:${sceneId}`)

  // 3. Render
  await updateRenderStatus(renderId, 'rendering')
  const renderOutput = await renderProduct({
    cleaned_image_url: cleanedUrl,
    scene_id: sceneId as any,
    platform: platform as any,
    colors,
    product_hint: productHint,
  })

  // 4. Post-processing
  await updateRenderStatus(renderId, 'post_processing')
  const preset = getPlatformPreset(platform)

  // 5. Tamamlandı
  await updateRenderField(renderId, {
    output_url: renderOutput.output_url,
    status: 'completed',
    completed_at: new Date().toISOString(),
    metadata: {
      width: preset.width,
      height: preset.height,
      format: preset.format,
      file_size_bytes: 0, // post-process'te doldurulur
      render_time_ms: renderOutput.render_time_ms,
      model_version: renderOutput.model_version,
      color_drift_score: 0, // sonraki sprint'te hesaplanacak
    },
  })
}

async function updateRenderStatus(renderId: string, status: RenderStatus, errorMessage?: string) {
  const serviceSupabase = await createServiceClient()
  await serviceSupabase
    .from('renders')
    .update({ status, ...(errorMessage ? { error_message: errorMessage } : {}) })
    .eq('id', renderId)
}

async function updateRenderField(renderId: string, fields: Record<string, unknown>) {
  const serviceSupabase = await createServiceClient()
  await serviceSupabase.from('renders').update(fields).eq('id', renderId)
}
