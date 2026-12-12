// Public endpoint for subscription links. The per-subscriber token is the only credential.
//
//   GET  ?action=confirm&token=…      -> marks the subscriber confirmed, redirects to the site
//   GET  ?action=unsubscribe&token=…  -> redirects to the site's unsubscribe page (no change yet,
//                                        so email link scanners can't unsubscribe people)
//   POST ?action=unsubscribe&token=…  -> deletes the subscriber. Used by the site's button and by
//                                        mail clients' one-click unsubscribe (RFC 8058).
//
// Deploy with: supabase functions deploy subscription --no-verify-jwt
import { SITE_URL, db, json } from '../_shared/email.ts'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const CORS = {
  'Access-Control-Allow-Origin': SITE_URL,
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

const redirectTo = (params: Record<string, string>) =>
  new Response(null, {
    status: 303,
    headers: { Location: `${SITE_URL}/blog/subscription?${new URLSearchParams(params)}` },
  })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })

  const url = new URL(req.url)
  const action = url.searchParams.get('action')
  const token = url.searchParams.get('token') ?? ''
  const validToken = UUID_RE.test(token)

  try {
    if (req.method === 'GET' && action === 'confirm') {
      if (!validToken) return redirectTo({ status: 'invalid' })
      const res = await db(`subscribers?unsubscribe_token=eq.${token}&select=id`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({ confirmed: true }),
      })
      if (!res.ok) throw new Error(await res.text())
      const rows = await res.json()
      return redirectTo({ status: rows.length ? 'confirmed' : 'invalid' })
    }

    if (req.method === 'GET' && action === 'unsubscribe') {
      return redirectTo(validToken ? { action: 'unsubscribe', token } : { status: 'invalid' })
    }

    if (req.method === 'POST' && action === 'unsubscribe') {
      if (!validToken) return new Response(JSON.stringify({ error: 'Invalid token' }), { status: 400, headers: { ...CORS, 'Content-Type': 'application/json' } })
      const res = await db(`subscribers?unsubscribe_token=eq.${token}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(await res.text())
      // Same response whether or not the token existed: nothing to leak
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { ...CORS, 'Content-Type': 'application/json' } })
    }

    return json({ error: 'Not found' }, 404)
  } catch (error) {
    console.error('subscription error:', error instanceof Error ? error.message : error)
    return req.method === 'GET'
      ? redirectTo({ status: 'error' })
      : new Response(JSON.stringify({ error: 'Something went wrong' }), { status: 500, headers: { ...CORS, 'Content-Type': 'application/json' } })
  }
})
