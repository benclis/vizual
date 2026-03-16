import { createServiceClient } from './supabase/server'

export const CREDIT_COSTS = {
  render_standard: 1,
  render_hd: 2,
  render_batch_item: 1,
} as const

export const CREDIT_PACKAGES = [
  { id: 'pack_50',  credits: 50,  price_try: 49,  price_usd: 2.99 },
  { id: 'pack_200', credits: 200, price_try: 149, price_usd: 8.99 },
  { id: 'pack_500', credits: 500, price_try: 299, price_usd: 17.99 },
] as const

/**
 * Kullanıcının kredi bakiyesini döndür
 */
export async function getUserCredits(userId: string): Promise<number> {
  const supabase = await createServiceClient()
  const { data, error } = await supabase
    .from('users')
    .select('credits')
    .eq('id', userId)
    .single()

  if (error) throw new Error(`Kredi sorgulama hatası: ${error.message}`)
  return data.credits
}

/**
 * Kredi kullan — atomic transaction
 * Yetersiz bakiyede hata fırlatır
 */
export async function useCredits(
  userId: string,
  amount: number,
  renderId?: string,
  note?: string
): Promise<{ remaining: number }> {
  const supabase = await createServiceClient()

  // Önce mevcut bakiyeyi kontrol et
  const current = await getUserCredits(userId)
  if (current < amount) {
    throw new Error(`Yetersiz kredi. Mevcut: ${current}, Gereken: ${amount}`)
  }

  // Atomic update
  const { data, error } = await supabase.rpc('deduct_credits', {
    p_user_id: userId,
    p_amount: amount,
    p_render_id: renderId ?? null,
    p_note: note ?? 'render',
  })

  if (error) throw new Error(`Kredi düşme hatası: ${error.message}`)

  return { remaining: data }
}

/**
 * Kredi ekle (satın alma / bonus)
 */
export async function addCredits(
  userId: string,
  amount: number,
  type: 'purchase' | 'bonus' | 'subscription_grant',
  stripePaymentId?: string
): Promise<{ new_balance: number }> {
  const supabase = await createServiceClient()

  const { data, error } = await supabase.rpc('add_credits', {
    p_user_id: userId,
    p_amount: amount,
    p_type: type,
    p_stripe_payment_id: stripePaymentId ?? null,
  })

  if (error) throw new Error(`Kredi ekleme hatası: ${error.message}`)

  return { new_balance: data }
}
