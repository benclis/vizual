import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('renders')
    .select('id, status, output_url, cleaned_url, error_message, metadata, completed_at')
    .eq('id', params.id)
    .eq('user_id', user.id)  // ownership kontrolü
    .single()

  if (error || !data) {
    return NextResponse.json({ error: 'Render bulunamadı' }, { status: 404 })
  }

  return NextResponse.json({ success: true, data })
}
