// Sends the "confirm your subscription" (double opt-in) welcome email.
//
// Called by a Supabase Database Webhook on INSERT into public.subscribers,
// with header  Authorization: Bearer <BLAST_SECRET>.
// Webhook payload: { type: 'INSERT', table: 'subscribers', record: { email, confirmed, unsubscribe_token, ... } }
// Can also be called manually with { email } to resend the confirmation.
// Deploy with: supabase functions deploy welcome-email --no-verify-jwt
import { SITE_URL, absoluteUrl, button, confirmUrl, db, json, layout, requireSecret, sendEmail } from '../_shared/email.ts'

interface Subscriber {
  email: string
  confirmed: boolean | null
  unsubscribe_token: string
}

const perks: [string, string, string][] = [
  ['&#128221;', 'New posts', 'Deep dives on building real AI systems: the design decisions, the trade-offs, and what breaks in production.'],
  ['&#128736;&#65039;', 'Project case studies', 'How I built things, with the architecture, the numbers, and what I would change.'],
  ['&#128172;', 'A direct line to me', "Reply to any email with a question or a topic you'd like me to cover. I read every one."],
]

function buildHtml(confirm: string): string {
  const avatar = absoluteUrl('/Linkedin PFP.jpg')
  const perkRows = perks
    .map(
      ([icon, title, text]) => `
      <tr>
        <td width="40" valign="top" style="padding:0 0 16px;font-size:22px;line-height:1.3;">${icon}</td>
        <td valign="top" style="padding:0 0 16px;">
          <p class="text" style="margin:0;font-size:15px;line-height:1.5;color:#1a1a1a;"><strong>${title}</strong><br><span class="muted" style="color:#4b5563;">${text}</span></p>
        </td>
      </tr>`
    )
    .join('')
  const link = (path: string, label: string) =>
    `<a href="${SITE_URL}${path}" style="color:#2c3e73;font-weight:600;text-decoration:none;">${label}</a>`

  const body = `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;">
      <tr>
        <td width="56" valign="middle"><img src="${avatar}" width="56" height="56" alt="Advait Joshi" style="display:block;width:56px;height:56px;border-radius:50%;border:0;object-fit:cover;"></td>
        <td valign="middle" style="padding-left:14px;">
          <p class="text" style="margin:0;font-size:20px;font-weight:700;line-height:1.3;color:#1a1a1a;">Hello! I'm Advait &#128075;</p>
          <p class="muted" style="margin:2px 0 0;font-size:14px;color:#6b7280;">AI Engineer &middot; writing at ${SITE_URL.replace(/^https?:\/\//, '')}</p>
        </td>
      </tr>
    </table>
    <p class="text" style="margin:0 0 24px;color:#1a1a1a;">Thanks for subscribing to my blog! There's just one step left: confirm that this is really your email.</p>
    ${button(confirm, 'Confirm my subscription')}
    <p class="muted" style="margin:16px 0 0;font-size:13px;color:#6b7280;">Didn't sign up? Just ignore this email and you won't hear from me again.</p>
    <hr class="rule" style="border:0;border-top:1px solid #e3e6eb;margin:28px 0 24px;">
    <p class="muted" style="margin:0 0 16px;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#6b7280;">What you'll get</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${perkRows}</table>
    <hr class="rule" style="border:0;border-top:1px solid #e3e6eb;margin:8px 0 20px;">
    <p class="text" style="margin:0 0 20px;font-size:15px;color:#1a1a1a;">While you're here: ${link('/blog', 'Read the blog')} &middot; ${link('/projects', 'See my projects')} &middot; ${link('/portfolio/about', 'About me')}</p>
    <p class="text" style="margin:0;color:#1a1a1a;">Thanks,<br>Advait</p>`
  return layout({
    preheader: "One click to confirm, then you'll get my new posts as soon as they're out.",
    body,
    accent: true,
    footerNote: `You are getting this because this address was entered on ${SITE_URL.replace(/^https?:\/\//, '')}.`,
  })
}

function buildText(confirm: string): string {
  return [
    "Hello! I'm Advait.",
    '',
    "Thanks for subscribing to my blog! There's just one step left: confirm that this is really your email:",
    confirm,
    '',
    "Didn't sign up? Just ignore this email and you won't hear from me again.",
    '',
    "What you'll get:",
    '- New posts: deep dives on building real AI systems.',
    '- Project case studies: architecture, numbers, and what I would change.',
    "- A direct line to me: reply to any email with a question or topic.",
    '',
    `Blog: ${SITE_URL}/blog`,
    `Projects: ${SITE_URL}/projects`,
    '',
    'Thanks,',
    'Advait',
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
