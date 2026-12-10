import type { Note } from '../../../lib/notes'
import { addNote, listNotes } from '../../../lib/notes'
import { revalidatePath } from 'next/cache'

export const dynamic = 'force-dynamic'

export async function GET() {
  return Response.json({ notes: listNotes() })
}

export async function POST(request: Request) {
  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return Response.json({ error: '请求体必须是 JSON。' }, { status: 400 })
  }

  const { author, body } = (payload ?? {}) as Partial<Note>
  const text = typeof body === 'string' ? body.trim() : ''
  if (text.length < 2 || text.length > 280) {
    return Response.json({ error: 'body 需要 2–280 个字符。' }, { status: 422 })
  }

  const note = addNote(
    typeof author === 'string' && author.trim() ? author.trim().slice(0, 16) : '匿名',
    text,
  )
  revalidatePath('/')

  return Response.json({ note }, { status: 201 })
}
