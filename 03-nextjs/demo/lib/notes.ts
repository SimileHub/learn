export type Note = {
  id: string
  author: string
  body: string
  createdAt: string
}

const seed: Note[] = [
  {
    id: 'seed-1',
    author: '阿澈',
    body: 'Server Component 直接读数据，客户端只负责交互——边界一下子清楚了。',
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
  },
  {
    id: 'seed-2',
    author: 'Mina',
    body: '这个留言墙没有数据库，重启开发服务器就会回到种子数据。',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: 'seed-3',
    author: '匿名',
    body: '试着把 lib/notes.ts 换成 SQLite，看看哪些文件需要改。',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
  },
]

// 开发时热更新会重复执行模块，用 globalThis 保住同一份内存数据
const globalStore = globalThis as unknown as { notes?: Note[] }
if (!globalStore.notes) globalStore.notes = seed
const notes = globalStore.notes

export function listNotes(): Note[] {
  return [...notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function addNote(author: string, body: string): Note {
  const note: Note = {
    id: crypto.randomUUID(),
    author,
    body,
    createdAt: new Date().toISOString(),
  }
  notes.unshift(note)
  return note
}
