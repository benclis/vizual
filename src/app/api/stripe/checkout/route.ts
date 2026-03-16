import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-04-10',
})

// Paket tanımları — TR ve USD fiyat ID'leri Stripe'ta oluşturulmuş olmalı
const PACKAGES = {
  pack_50: {
    name: '50 Kredi',
    credits: 50,
    price_try_cents: 4900,   // 49 TL
    price_usd_cents: 299,    // $2.99
  },
  pack_200: {
    name: '200 Kredi',
    credits: 200,
    price_try_cents: 14900,  // 149 TL
    price_usd_cents: 899,    // $8.99
  },
  pack_500: {
    name: '500 Kredi',
    credits: 500,
    price_try_cents: 29900,  // 299 TL
    price_usd_cents: 1799,   // $17.99
  },
} as const

type PackageId = keyof typeof PACKAGES

const Schema = z.object({
  package_id: z.enum(['pack_50', 'pack_200', 'pack_500']),
  currency:   z.enum(['try', 'usd']).default('try'),
})

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body   = await req.json()
    const parsed = Schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Geçersiz istek' }, { status: 400 })
    }

    const { package_id, currency } = parsed.data
    const pkg = PACKAGES[package_id as PackageId]

    // Kullanıcının Stripe customer ID'si var mı?
    const { data: profile } = await supabase
      .from('users')
      .select('stripe_customer_id, email, full_name')
      .eq('id', user.id)
      .single()

    let customerId = profile?.stripe_customer_id

    // Yoksa oluştur
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: profile?.email ?? user.email!,
        name:  profile?.full_name ?? undefined,
        metadata: { supabase_user_id: user.id },
      })
      customerId = customer.id

      // DB'ye kaydet
      await supabase
        .from('users')
        .update({ stripe_customer_id: customerId })
        .eq('id', user.id)
    }

    const unitAmount = currency === 'try'
      ? pkg.price_try_cents
      : pkg.price_usd_cents

    // Checkout session oluştur
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency,
            unit_amount: unitAmount,
            product_data: {
              name: `Vizual — ${pkg.name}`,
              description: `${pkg.credits} render kredisi`,
            },
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=success&credits=${pkg.credits}`,
      cancel_url:  `${process.env.NEXT_PUBLIC_APP_URL}/pricing?payment=cancelled`,
      metadata: {
        user_id:    user.id,
        package_id: package_id,
      },
    })

    return NextResponse.json({ success: true, data: { checkout_url: session.url } })
  } catch (err) {
    console.error('Checkout error:', err)
    return NextResponse.json({ error: 'Ödeme başlatılamadı' }, { status: 500 })
  }
}
