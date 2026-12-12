// Shared helpers for the newsletter edge functions.
// Everything provider-specific (Resend) lives in the "Sending" section at the bottom.

// ── Config ──────────────────────────────────────────────────────────────────
// Keep in sync with src/lib/site.ts (edge functions are deployed separately and
// can't import it). Can be overridden with a SITE_URL secret.
export const SITE_URL = (Deno.env.get('SITE_URL') || 'https://advaitszone.com').replace(/\/+$/, '')
export const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? ''
export const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
const FROM_NAME = 'Advait Joshi'
// Must be on the domain verified in Resend
const EMAIL_FROM = Deno.env.get('EMAIL_FROM') || `${FROM_NAME} <advait@advaitszone.com>`
// Where replies go (your normal inbox). Keep in sync with CONTACT_EMAIL in src/lib/site.ts
const REPLY_TO = Deno.env.get('REPLY_TO') || 'advait.official.work@gmail.com'

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

// ── Auth: fail closed if the secret is not configured ───────────────────────
function timingSafeEqual(a: string, b: string): boolean {
  const ab = new TextEncoder().encode(a)
  const bb = new TextEncoder().encode(b)
  let diff = ab.length ^ bb.length
  for (let i = 0; i < Math.max(ab.length, bb.length); i++) diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0)
  return diff === 0
}

/** Returns an error Response if the request is not authorised, otherwise null. */
export function requireSecret(req: Request): Response | null {
  const secret = Deno.env.get('BLAST_SECRET')
  if (!secret || secret.length < 16) {
    console.error('BLAST_SECRET is missing or too short; refusing all requests')
    return json({ error: 'Server not configured' }, 500)
  }
  const header = req.headers.get('Authorization') ?? ''
  if (!timingSafeEqual(header, `Bearer ${secret}`)) {
    // Explain why (never the value) so webhook misconfigurations are easy to spot in the logs
    const reason = !header
      ? 'no Authorization header'
      : !header.startsWith('Bearer ')
        ? 'Authorization header must be "Bearer <BLAST_SECRET>" (with one space after Bearer)'
        : 'secret does not match BLAST_SECRET'
    console.warn(`Unauthorized: ${reason}`)
    return json({ error: 'Unauthorized' }, 401)
  }
  return null
}

// ── Supabase REST (service role, server-side only) ──────────────────────────
export async function db(path: string, init: RequestInit = {}): Promise<Response> {
  return await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  })
}

// ── Links ───────────────────────────────────────────────────────────────────
const FUNCTIONS_URL = `${SUPABASE_URL}/functions/v1`
export const confirmUrl = (token: string) => `${FUNCTIONS_URL}/subscription?action=confirm&token=${encodeURIComponent(token)}`
export const unsubscribeUrl = (token: string) => `${FUNCTIONS_URL}/subscription?action=unsubscribe&token=${encodeURIComponent(token)}`

export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  return encodeURI(`${SITE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`)
}

// ── HTML helpers ────────────────────────────────────────────────────────────
export function esc(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const BRAND = '#2c3e73' // solid colour: Gmail/Outlook drop CSS gradients
const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '')

/** Bulletproof button: solid bgcolor so it is visible in every client. */
export function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0">
  <tr>
    <td bgcolor="${BRAND}" style="background-color:${BRAND};border-radius:8px;">
      <a href="${esc(href)}" class="btn" style="display:inline-block;padding:14px 28px;font-size:16px;font-weight:600;line-height:1;color:#ffffff;text-decoration:none;border-radius:8px;">${esc(label)}</a>
    </td>
  </tr>
</table>`
}

interface LayoutOptions {
  /** Hidden inbox preview text */
  preheader: string
  /** Main content (already-escaped HTML) */
  body: string
  /** Footer reason line + optional unsubscribe link */
  footerNote: string
  unsubscribe?: string
  /** Thin brand-coloured bar on top of the card */
  accent?: boolean
}

export function layout({ preheader, body, footerNote, unsubscribe, accent }: LayoutOptions): string {
  const year = new Date().getFullYear()
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>${esc(FROM_NAME)}</title>
  <style>
    body { margin:0; padding:0; }
    a { color:${BRAND}; }
    @media (max-width:600px) {
      .pad { padding-left:24px !important; padding-right:24px !important; }
      .h1 { font-size:24px !important; }
    }
    @media (prefers-color-scheme: dark) {
      .bg { background-color:#111111 !important; }
      .card { background-color:#1c1c1c !important; border-color:#2e2e2e !important; }
      .rule { border-color:#2e2e2e !important; }
      .accent { border-top-color:#5b6fb8 !important; }
      .text { color:#e8e8e8 !important; }
      .muted { color:#a0a0a0 !important; }
      a { color:#9db4ff !important; }
      .btn { color:#ffffff !important; }
    }
  </style>
</head>
<body class="bg" style="margin:0;padding:0;background-color:#f4f5f7;">
  <!-- Preheader: shown in the inbox preview, hidden in the email -->
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#f4f5f7;opacity:0;">${esc(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="bg" bgcolor="#f4f5f7" style="background-color:#f4f5f7;">
    <tr>
      <td align="center" style="padding:32px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
          <tr>
            <td class="pad" style="padding:0 40px 16px;">
              <a href="${SITE_URL}" class="text" style="font-size:15px;font-weight:700;color:#1a1a1a;text-decoration:none;">${esc(FROM_NAME)}</a>
            </td>
          </tr>
          <tr>
            <td class="card pad text${accent ? ' accent' : ''}" bgcolor="#ffffff" style="background-color:#ffffff;border:1px solid #e3e6eb;${accent ? `border-top:4px solid ${BRAND};` : ''}border-radius:12px;padding:36px 40px;color:#1a1a1a;font-size:16px;line-height:1.6;">
              ${body}
            </td>
          </tr>
          <tr>
            <td class="pad muted" style="padding:20px 40px 0;font-size:13px;line-height:1.6;color:#6b7280;text-align:center;">
              ${footerNote}<br>
              ${unsubscribe ? `<a href="${esc(unsubscribe)}" style="color:#6b7280;text-decoration:underline;">Unsubscribe</a> &middot; ` : ''}<a href="${SITE_URL}" style="color:#6b7280;text-decoration:underline;">${esc(SITE_HOST)}</a> &middot; &copy; ${year} ${esc(FROM_NAME)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

// ── Sending via Resend (https://resend.com/docs/api-reference) ──────────────
export interface OutgoingEmail {
  to: string
  subject: string
  html: string
  text: string
  /** Adds List-Unsubscribe + one-click headers */
  unsubscribe?: string
}

function toResend(mail: OutgoingEmail) {
  return {
    from: EMAIL_FROM,
    to: [mail.to],
    reply_to: REPLY_TO,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    headers: mail.unsubscribe
      ? { 'List-Unsubscribe': `<${mail.unsubscribe}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' }
      : undefined,
  }
}

async function resend(path: string, body: unknown) {
  if (!RESEND_API_KEY) throw new Error('RESEND_API_KEY not configured in Supabase secrets')
  const res = await fetch(`https://api.resend.com${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`Resend ${res.status}: ${data?.message ?? JSON.stringify(data)}`)
  return data
}

/** Send one email. Returns the Resend message id. */
export async function sendEmail(mail: OutgoingEmail): Promise<string> {
  const data = await resend('/emails', toResend(mail))
  return data.id
}

/** Send many emails, up to 100 per request (Resend batch limit). Returns how many were accepted. */
export async function sendBatch(mails: OutgoingEmail[]): Promise<{ sent: number; errors: string[] }> {
  let sent = 0
  const errors: string[] = []
  for (let i = 0; i < mails.length; i += 100) {
    const chunk = mails.slice(i, i + 100)
    try {
      await resend('/emails/batch', chunk.map(toResend))
      sent += chunk.length
    } catch (err) {
      errors.push(`emails ${i + 1}-${i + chunk.length}: ${err instanceof Error ? err.message : String(err)}`)
    }
  }
  return { sent, errors }
}
