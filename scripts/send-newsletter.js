/**
 * send-newsletter.js
 *
 * Emails confirmed subscribers about a blog post. Title, description, tags, date and
 * image are read from the post's markdown file, so they always match the site.
 *
 * Usage:
 *   node scripts/send-newsletter.js --slug intro-to-rag --test you@example.com   # send a test to yourself
 *   node scripts/send-newsletter.js --slug intro-to-rag                          # real send (asks to confirm)
 *   node scripts/send-newsletter.js --slug intro-to-rag --yes                    # real send, no prompt
 *
 * Needs in .env (never committed): BLAST_SECRET and VITE_SUPABASE_URL.
 * --secret <value> overrides BLAST_SECRET.
 */

import fs from 'fs'
import path from 'path'
import readline from 'readline/promises'
import { fileURLToPath } from 'url'
import matter from 'gray-matter'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// ── Load .env ────────────────────────────────────────────────────────────────
function loadEnv() {
  try {
    const content = fs.readFileSync(path.join(ROOT, '.env'), 'utf-8')
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eqIdx = trimmed.indexOf('=')
      if (eqIdx === -1) continue
      const key = trimmed.slice(0, eqIdx).trim()
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^(['"])(.*)\1$/, '$2')
      if (key && !process.env[key]) process.env[key] = val
    }
  } catch {
    // .env not found, rely on process.env
  }
}
loadEnv()

// ── CLI args ─────────────────────────────────────────────────────────────────
const args = process.argv.slice(2)
const getArg = (flag) => {
  const i = args.indexOf(flag)
  return i !== -1 ? args[i + 1] : null
}
const slug = getArg('--slug')
const testEmail = getArg('--test')
const skipPrompt = args.includes('--yes')
const secret = getArg('--secret') || process.env.BLAST_SECRET
const supabaseUrl = process.env.VITE_SUPABASE_URL

function fail(message) {
  console.error(`\n❌  ${message}\n`)
  process.exit(1)
}

if (!slug) {
  fail('Missing --slug.\n\nUsage:\n  node scripts/send-newsletter.js --slug <post-slug> [--test you@example.com] [--yes]')
}
if (!secret) fail('BLAST_SECRET not found. Add it to .env or pass --secret.')
if (!supabaseUrl) fail('VITE_SUPABASE_URL not found in .env.')

// ── Find the post by slug ───────────────────────────────────────────────────
const postsDir = path.join(ROOT, 'content', 'posts')
const posts = fs
  .readdirSync(postsDir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => matter(fs.readFileSync(path.join(postsDir, f), 'utf-8')))
const post = posts.find((p) => p.data.slug === slug)
if (!post) {
  fail(`No post with slug "${slug}". Available:\n  ${posts.map((p) => p.data.slug).join('\n  ')}`)
}

const { data, content } = post
const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : data.date
const payload = {
  title: data.title,
  slug,
  description: data.description || '',
  tags: data.tags || [],
  date,
  image: data.image || content.match(/!\[.*?\]\((.*?)\)/)?.[1] || undefined,
}

// ── Optional personal note: content/newsletters/<slug>.md ───────────────────
//   ---
//   topic: "how I designed the evaluation dataset for my RAG experiments"   (ends "Today's blog post is on …")
//   ps: "Hit reply and tell me how you evaluate your RAG system."
//   ---
//   Optional extra paragraphs, separated by blank lines.
const notePath = path.join(ROOT, 'content', 'newsletters', `${slug}.md`)
if (fs.existsSync(notePath)) {
  const { data: n, content: body } = matter(fs.readFileSync(notePath, 'utf-8'))
  payload.note = {
    topic: n.topic || undefined,
    ps: n.ps || undefined,
    paragraphs: body.split(/\r?\n\s*\r?\n/).map((s) => s.replace(/\s*\r?\n\s*/g, ' ').trim()).filter(Boolean),
  }
}

const FUNCTION_URL =`${supabaseUrl.replace(/\/+$/, '')}/functions/v1/newsletter-blast`

async function callBlast(extra) {
  const res = await fetch(FUNCTION_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, ...extra }),
  })
  const text = await res.text()
  let body
  try {
    body = JSON.parse(text)
  } catch {
    fail(`Unexpected response (${res.status}): ${text}`)
  }
  if (!res.ok || !body.success) fail(`Request failed (${res.status}): ${body.error || text}`)
  return body
}

// ── Run ──────────────────────────────────────────────────────────────────────
console.log(`\n📧  ${payload.title}`)
console.log(`    /blog/${slug}  ·  ${date}${payload.tags.length ? `  ·  ${payload.tags.join(', ')}` : ''}`)
const topic = (payload.note?.topic || payload.title).replace(/[.!?]+$/, '')
console.log(`\n    Hello! … Today's blog post is on ${payload.note?.topic ? topic : `"${topic}"`}.`)
payload.note?.paragraphs?.forEach((para) => console.log(`    ${para.length > 90 ? `${para.slice(0, 87)}...` : para}`))
if (payload.note?.ps) console.log(`    P.S. ${payload.note.ps}`)
if (!payload.note) console.log(`    (no note file: content/newsletters/${slug}.md, using the post title)`)

if (testEmail) {
  await callBlast({ testEmail })
  console.log(`\n✅  Test email sent to ${testEmail}. Check your inbox (and spam).`)
  console.log('    The unsubscribe link in a test email is a placeholder.\n')
  process.exit(0)
}

const { total_subscribers: count } = await callBlast({ dryRun: true })
if (!count) {
  console.log('\nNo confirmed subscribers yet. Nothing sent.\n')
  process.exit(0)
}

if (!skipPrompt) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  const answer = await rl.question(`\nSend to ${count} subscriber${count === 1 ? '' : 's'}? (y/N) `)
  rl.close()
  if (answer.trim().toLowerCase() !== 'y') {
    console.log('Cancelled. Nothing sent.\n')
    process.exit(0)
  }
}

const result = await callBlast({})
if (result.sent === 0 && result.failed > 0) {
  fail(`No emails were sent. ${result.errors?.[0] ?? 'Check RESEND_API_KEY and your domain in Resend.'}`)
}
console.log(`\n✅  Sent to ${result.sent} of ${result.total_subscribers} subscribers.`)
if (result.failed > 0) console.warn(`⚠️   ${result.failed} failed:`, result.errors)
console.log('')
