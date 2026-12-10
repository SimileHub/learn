import { randomUUID } from 'node:crypto'

const seed = [
  {
    id: randomUUID(),
    title: '设计数据密集型应用',
    author: 'Martin Kleppmann',
    year: 2017,
    tags: ['架构', '数据'],
    createdAt: '2026-01-04T08:00:00.000Z',
  },
  {
    id: randomUUID(),
    title: 'Node.js 设计模式',
    author: 'Mario Casciaro',
    year: 2020,
    tags: ['Node.js', '模式'],
    createdAt: '2026-02-11T08:00:00.000Z',
  },
  {
    id: randomUUID(),
    title: 'HTTP 权威指南',
    author: 'David Gourley',
    year: 2002,
    tags: ['网络'],
    createdAt: '2026-03-02T08:00:00.000Z',
  },
]

let books = structuredClone(seed)

export function resetBooks() {
  books = structuredClone(seed)
}

export function listBooks({ q = '', page = 1, pageSize = 5 } = {}) {
  const keyword = q.trim().toLowerCase()
  const filtered = keyword
    ? books.filter((book) =>
        `${book.title} ${book.author} ${book.tags.join(' ')}`
          .toLowerCase()
          .includes(keyword),
      )
    : books

  const start = (page - 1) * pageSize
  return {
    data: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageSize,
  }
}

export function findBook(id) {
  return books.find((book) => book.id === id)
}

export function createBook(input) {
  const book = {
    id: randomUUID(),
    ...input,
    createdAt: new Date().toISOString(),
  }
  books.unshift(book)
  return book
}

export function updateBook(id, patch) {
  const index = books.findIndex((book) => book.id === id)
  if (index === -1) return undefined

  books[index] = { ...books[index], ...patch, id }
  return books[index]
}

export function removeBook(id) {
  const index = books.findIndex((book) => book.id === id)
  if (index === -1) return false
  books.splice(index, 1)
  return true
}
