import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE_MB = 20

export async function POST(req: NextRequest) {
  try {
    // Auth kontrolü
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await req.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'Dosya bulunamadı' }, { status: 400 })
    }

    // Validasyon
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Desteklenmeyen format. JPG, PNG veya WEBP yükleyin.' },
        { status: 400 }
      )
    }

    const sizeMB = file.size / 1024 / 1024
    if (sizeMB > MAX_SIZE_MB) {
      return NextResponse.json(
        { error: `Dosya çok büyük. Maksimum ${MAX_SIZE_MB}MB.` },
        { status: 400 }
      )
    }

    // Supabase Storage'a yükle
    const ext = file.name.split('.').pop() ?? 'jpg'
    const fileName = `${user.id}/${Date.now()}-original.${ext}`

    const arrayBuffer = await file.arrayBuffer()
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('renders')
      .upload(fileName, arrayBuffer, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) {
      console.error('Upload error:', uploadError)
      return NextResponse.json(
        { error: 'Yükleme başarısız: ' + uploadError.message },
        { status: 500 }
      )
    }

    // Public URL al
    const { data: { publicUrl } } = supabase.storage
      .from('renders')
      .getPublicUrl(uploadData.path)

    return NextResponse.json({
      success: true,
      data: {
        url: publicUrl,
        path: uploadData.path,
        size: file.size,
        type: file.type,
      },
    })
  } catch (err) {
    console.error('Upload route error:', err)
    return NextResponse.json(
      { error: 'Sunucu hatası' },
      { status: 500 }
    )
  }
}
