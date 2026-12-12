// Sends the "confirm your subscription" (double opt-in) welcome email.
//
// Called by a Supabase Database Webhook on INSERT into public.subscribers,
// with header  Authorization: Bearer <BLAST_SECRET>.
// Webhook payload: { type: 'INSERT', table: 'subscribers', record: { email, confirmed, unsubscribe_token, ... } }
// Can also be called manually with { email } to resend the confirmation.
// Deploy with: supabase functions deploy welcome-email --no-verify-jwt
import { SITE_URL, button, confirmUrl, db, json, layout, requireSecret, sendEmail } from '../_shared/email.ts'

interface Subscriber {
  email: string
  confirmed: boolean | null
  unsubscribe_token: string
}

function buildHtml(confirm: string): string {
  const body = `
    <h1 class="h1 text" style="margin:0 0 16px;font-size:26px;line-height:1.25;font-weight:700;color:#1a1a1a;">One click to confirm</h1>
    <p class="text" style="margin:0 0 24px;color:#1a1a1a;">Thanks for subscribing! Please confirm your email so I can send you new posts.</p>
    ${button(confirm, 'Confirm my subscription')}
    <p class="muted" style="margin:24px 0 0;font-size:14px;color:#6b7280;">If you didn't sign up, ignore this email and you won't hear from me again.</p>
    <hr class="rule" style="border:0;border-top:1px solid #e3e6eb;margin:28px 0;">
    <p class="text" style="margin:0 0 12px;color:#1a1a1a;">I write about building real AI systems: the design decisions, the trade-offs, and what breaks when a prototype meets production. Explaining things clearly helps me understand them better too, so we both learn.</p>
    <p class="text" style="margin:0;color:#1a1a1a;">Got a question or a topic you'd like me to cover? Just reply to this email. I read every one.</p>`
  return layout({
    preheader: 'Confirm your subscription to new posts from Advait Joshi.',
    body,
    footerNote: `You are getting this because this address was entered on ${SITE_URL.replace(/^https?:\/\//, '')}.`,
  })
}

function buildText(confirm: string): string {
  return [
    'One click to confirm',
    '',
    'Thanks for subscribing! Please confirm your email so I can send you new posts:',
    confirm,
    '',
    "If you didn't sign up, ignore this email and you won't hear from me again.",
    '',
    'I write about building real AI systems: the design decisions, the trade-offs,',
    'and what breaks when a prototype meets production.',
    "Got a question or a topic you'd like me to cover? Just reply to this email.",
    '',
    '--',
    'Advait Joshi',
    SITE_URL,
  ].join('\n')
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  const denied = requireSecret(req)
  if (denied) return denied

  try {
    const payload = await req.json()

    // Webhook payload carries the full row; a manual call only has { email }
    let subscriber: Subscriber | undefined = payload?.record
    if (!subscriber?.unsubscribe_token) {
      const email = String(payload?.email ?? payload?.record?.email ?? '').trim().toLowerCase()
      if (!email) return json({ error: 'Missing email' }, 400)
      const res = await db(`subscribers?email=eq.${encodeURIComponent(email)}&select=email,confirmed,unsubscribe_token`)
      if (!res.ok) throw new Error(`Lookup failed: ${await res.text()}`)
      subscriber = (await res.json())[0]
      if (!subscriber) return json({ error: 'Subscriber not found' }, 404)
    }

    if (subscriber.confirmed) return json({ success: true, skipped: 'already confirmed' })

    const confirm = confirmUrl(subscriber.unsubscribe_token)
    await sendEmail({
      to: subscriber.email,
      subject: 'Confirm your subscription',
      html: buildHtml(confirm),
      text: buildText(confirm),
    })
    return json({ success: true, email: subscriber.email })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error('welcome-email error:', message)
    return json({ error: message }, 500)
  }
})
