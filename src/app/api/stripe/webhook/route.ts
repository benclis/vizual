import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { addCredits } from '@/lib/credits'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-04-10',
})

// Kredi paketi → kredi miktarı eşlemesi
const PACKAGE_CREDITS: Record<string, number> = {
  pack_50:  50,
  pack_200: 200,
  pack_500: 500,
}

export async function POST(req: NextRequest) {
  const body      = await req.text()
  const signature = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error('Webhook imza hatası:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  switch (event.type) {

    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const userId    = session.metadata?.user_id
      const packageId = session.metadata?.package_id

      if (!userId || !packageId) {
        console.error('Webhook: metadata eksik', session.id)
        break
      }

      const credits = PACKAGE_CREDITS[packageId]
      if (!credits) {
        console.error('Webhook: bilinmeyen paket', packageId)
        break
      }

      try {
        await addCredits(userId, credits, 'purchase', session.payment_intent as string)
        console.log(`Kredi eklendi: ${credits} → user ${userId}`)
      } catch (err) {
        console.error('Kredi ekleme hatası:', err)
        // Stripe webhook'u 5xx'te retry yapar — hatayı fırlat
        return NextResponse.json({ error: 'Credits failed' }, { status: 500 })
      }
      break
    }

    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      // Abonelik mantığı Faz 2'de — şimdilik log
      const sub = event.data.object as Stripe.Subscription
      console.log('Subscription event:', sub.id, sub.status)
      break
    }

    case 'customer.subscription.deleted': {
      // Plan'ı free'ye düşür — Faz 2
      break
    }

    default:
      // Diğer eventleri ignore et
      break
  }

  return NextResponse.json({ received: true })
}
