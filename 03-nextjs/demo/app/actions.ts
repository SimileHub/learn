'use server'

import { revalidatePath } from 'next/cache'
import { addNote } from '../lib/notes'
import type { NoteState } from '../lib/note-state'

export async function createNote(
  _prev: NoteState,
  formData: FormData,
): Promise<NoteState> {
  const author = String(formData.get('author') ?? '').trim() || '匿名'
  const body = String(formData.get('body') ?? '').trim()

  if (body.length < 2) {
    return { status: 'error', message: '至少写两个字再发布。' }
  }
  if (body.length > 280) {
    return { status: 'error', message: '最多 280 个字。' }
  }

  addNote(author.slice(0, 16), body)
  revalidatePath('/')

  return { status: 'success', message: '已发布，列表已经刷新。' }
}
