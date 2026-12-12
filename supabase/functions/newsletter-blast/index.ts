// POST /newsletter-blast   (Authorization: Bearer <BLAST_SECRET>)
// Body: { title, slug, description?, tags?, image?, date?, note?, testEmail?, dryRun? }
//   note      -> { topic?, paragraphs?: string[], ps? } personal note shown above the post
//   testEmail -> send only to that address (unsubscribe link is a placeholder)
//   dryRun    -> send nothing, return the number of confirmed subscribers
// Deploy with: supabase functions deploy newsletter-blast --no-verify-jwt
import {
  SITE_URL, absoluteUrl, button, db, esc, json, layout, requireSecret, sendBatch, unsubscribeUrl,
} from '../_shared/email.ts'

interface Post {
  title: string
  slug: string
  description: string
  tags: string[]
  image?: string
  date: string
}

interface Note {
  /** Ends "Today's blog post is on …". Defaults to the post title. */
  topic: string
  /** True when topic is the post title: shown in quotes */
  isTitle: boolean
  /** Extra paragraphs after the intro */
  paragraphs: string[]
  ps?: string
}

function formatDate(date?: string): string {
  const d = date ? new Date(date) : new Date()
  return (Number.isNaN(d.getTime()) ? new Date() : d)
    .toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

const p = (html: string, extra = '') =>
  `<p class="text" style="margin:0 0 16px;color:#1a1a1a;${extra}">${html}</p>`

function buildHtml(post: Post, note: Note, postUrl: string, unsubscribe: string): string {
  const meta = [post.date, ...post.tags.slice(0, 2)].map(esc).join(' &middot; ')
  const cover = post.image
    ? `<a href="${esc(postUrl)}"><img src="${esc(absoluteUrl(post.image))}" width="436" alt="" style="display:block;width:100%;max-width:436px;height:auto;border:0;border-radius:6px;margin:0 0 20px;"></a>`
    : ''

  const intro = [
    p('Hello!'),
    p(`I hope you are doing well. I am <a href="${SITE_URL}" style="color:#2c3e73;font-weight:600;">Advait Joshi</a> and I have written a new blog. Today's blog post is on <strong>${note.isTitle ? `&ldquo;${esc(note.topic)}&rdquo;` : esc(note.topic)}</strong>.`),
    ...note.paragraphs.map((para) => p(esc(para))),
  ].join('')

  // The post, as a bordered preview inside the letter
  const preview = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 28px;">
      <tr>
        <td class="rule" style="border:1px solid #e3e6eb;border-radius:10px;padding:20px;">
          ${cover}
          <h1 class="h1 text" style="margin:0 0 6px;font-size:22px;line-height:1.3;font-weight:700;color:#1a1a1a;">${esc(post.title)}</h1>
          <p class="muted" style="margin:0 0 14px;font-size:14px;color:#6b7280;">${meta}</p>
          ${post.description ? `<p class="text" style="margin:0 0 20px;font-size:15px;color:#1a1a1a;">${esc(post.description)}</p>` : ''}
          ${button(postUrl, 'Read the post')}
        </td>
      </tr>
    </table>`

  const signoff = p('Thanks for reading,<br>Advait', 'margin-bottom:0;') +
    (note.ps ? `<p class="muted" style="margin:20px 0 0;font-size:15px;color:#4b5563;"><strong>P.S.</strong> ${esc(note.ps)}</p>` : '')

  return layout({
    preheader: `Today's blog post is on ${note.isTitle ? `"${note.topic}"` : note.topic}`,
    body: intro + preview + signoff,
    footerNote: 'You are getting this because you subscribed to new posts from Advait Joshi.',
    unsubscribe,
  })
}

function buildText(post: Post, note: Note, postUrl: string, unsubscribe: string): string {
  return [
    'Hello!',
    '',
    `I hope you are doing well. I am Advait Joshi (${SITE_URL}) and I have written a new blog. Today's blog post is on ${note.isTitle ? `"${note.topic}"` : note.topic}.`,
    ...note.paragraphs.flatMap((para) => ['', para]),
    '',
    `${post.title}`,
    post.description,
    `Read it here: ${postUrl}`,
    '',
    'Thanks for reading,',
    'Advait',
    ...(note.ps ? ['', `P.S. ${note.ps}`] : []),
    '',
    '--',
    'You are getting this because you subscribed to new posts from Advait Joshi.',
    `Unsubscribe: ${unsubscribe}`,
  ].join('\n')
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  const denied = requireSecret(req)
  if (denied) return denied

  try {
    const input = await req.json()
    if (!input?.title || !input?.slug) return json({ error: 'Missing required fields: title, slug' }, 400)

    const post: Post = {
      title: String(input.title),
      slug: String(input.slug),
      description: String(input.description ?? ''),
      tags: Array.isArray(input.tags) ? input.tags.map(String) : [],
      image: input.image ? String(input.image) : undefined,
      date: formatDate(input.date),
    }
    const rawNote = input.note ?? {}
    const note: Note = {
      topic: String(rawNote.topic || post.title).trim().replace(/[.!?]+$/, ''),
      isTitle: !rawNote.topic,
      paragraphs: Array.isArray(rawNote.paragraphs) ? rawNote.paragraphs.map(String).filter(Boolean) : [],
      ps: rawNote.ps ? String(rawNote.ps) : undefined,
    }
    const postUrl = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`
    const subject = `New post: ${post.title}`

    // ── Recipients ───────────────────────────────────────────────────────
    let recipients: { email: string; token: string }[]
    if (input.testEmail) {
      recipients = [{ email: String(input.testEmail), token: 'test-preview' }]
    } else {
      const res = await db('subscribers?confirmed=eq.true&select=email,unsubscribe_token')
      if (!res.ok) throw new Error(`Failed to fetch subscribers: ${await res.text()}`)
      const rows: { email: string; unsubscribe_token: string }[] = await res.json()
      recipients = rows.map((r) => ({ email: r.email, token: r.unsubscribe_token }))
    }

    if (input.dryRun) return json({ success: true, dryRun: true, total_subscribers: recipients.length })
    if (recipients.length === 0) return json({ success: true, message: 'No confirmed subscribers found', sent: 0 })

    // ── Send: one email per subscriber (each has its own unsubscribe link), batched ─
    const { sent, errors } = await sendBatch(
      recipients.map(({ email, token }) => {
        const unsubscribe = unsubscribeUrl(token)
        return {
          to: email,
          subject,
          html: buildHtml(post, note, postUrl, unsubscribe),
          text: buildText(post, note, postUrl, unsubscribe),
          unsubscribe,
        }
      })
    )
    errors.forEach((e) => console.error('Batch failed:', e))

    return json({
      success: true,
      total_subscribers: recipients.length,
      sent,
      failed: recipients.length - sent,
      errors: errors.length ? errors : undefined,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error('newsletter-blast error:', message)
    return json({ error: message }, 500)
  }
})
