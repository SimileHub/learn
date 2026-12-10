import type { CSSProperties } from 'react'
import { NoteForm } from '../components/NoteForm'
import { listNotes } from '../lib/notes'

export const dynamic = 'force-dynamic'

const timeFormat = new Intl.DateTimeFormat('zh-CN', {
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export default function HomePage() {
  const notes = listNotes()

  return (
    <main className="page">
      <header className="hero">
        <p className="kicker">NEXT.JS 16 · APP ROUTER · RSC</p>
        <h1>
          留言<span>墙</span>
        </h1>
        <p className="intro">
          一个没有数据库的全栈小例子：服务端组件读数据，客户端组件管交互，
          Server Action 负责写入。
        </p>
        <div className="hero-meta">
          <span>{notes.length} 张便签</span>
          <span>内存存储 · 重启即重置</span>
          <a href="/api/notes">查看 JSON API →</a>
        </div>
      </header>

      <section className="board" aria-label="留言列表">
        <NoteForm />

        <div className="notes">
          <div className="notes-head">
            <h2>墙上的话</h2>
            <span>按时间倒序</span>
          </div>

          <ul>
            {notes.map((note, index) => (
              <li
                key={note.id}
                className="note"
                style={{ '--tilt': `${index % 3 === 0 ? -0.6 : index % 3 === 1 ? 0.4 : 0}deg` } as CSSProperties}
              >
                <p>{note.body}</p>
                <footer>
                  <strong>{note.author}</strong>
                  <time dateTime={note.createdAt}>
                    {timeFormat.format(new Date(note.createdAt))}
                  </time>
                </footer>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="foot">
        <span>app/page.tsx · Server Component</span>
        <span>components/NoteForm.tsx · Client Component</span>
      </footer>
    </main>
  )
}
