import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import StudioShell from '@/components/studio/StudioShell'

export default async function StudioPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  // Kullanıcı profili ve kredi bilgisi
  const { data: profile } = await supabase
    .from('users')
    .select('credits, plan, full_name, preferred_platform')
    .eq('id', user.id)
    .single()

  return (
    <StudioShell
      user={{
        id: user.id,
        email: user.email!,
        full_name: profile?.full_name ?? null,
        credits: profile?.credits ?? 0,
        plan: profile?.plan ?? 'free',
        preferred_platform: profile?.preferred_platform ?? 'trendyol',
      }}
    />
  )
}
