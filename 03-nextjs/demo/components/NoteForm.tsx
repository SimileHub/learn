'use client'

import { useActionState, useEffect, useRef } from 'react'
import { useFormStatus } from 'react-dom'
import { createNote } from '../app/actions'
import { initialNoteState } from '../lib/note-state'

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button className="publish" type="submit" disabled={pending}>
      {pending ? '发布中…' : '贴上墙'}
    </button>
  )
}

export function NoteForm() {
  const [state, formAction] = useActionState(createNote, initialNoteState)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.status === 'success') formRef.current?.reset()
  }, [state.status])

  return (
    <form ref={formRef} className="note-form" action={formAction}>
      <div className="form-head">
        <h2>写一张便签</h2>
        <span>Server Action 直接把表单写进内存</span>
      </div>

      <label>
        <span>署名</span>
        <input name="author" maxLength={16} placeholder="匿名" autoComplete="off" />
      </label>

      <label>
        <span>内容</span>
        <textarea
          name="body"
          rows={4}
          maxLength={280}
          placeholder="今天学到的一个点……"
          required
        />
      </label>

      <div className="form-foot">
        <p
          className={`message ${state.status}`}
          role="status"
          aria-live="polite"
        >
          {state.message}
        </p>
        <SubmitButton />
      </div>
    </form>
  )
}
