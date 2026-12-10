import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { createApp } from '../src/app.js'
import { resetBooks } from '../src/data/store.js'

let server
let base

before(async () => {
  server = createApp().listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  const { port } = server.address()
  base = `http://127.0.0.1:${port}`
})

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
  })
})

beforeEach(() => {
  resetBooks()
})

function api(path, options = {}) {
  return fetch(`${base}${path}`, {
    headers: { 'content-type': 'application/json' },
    ...options,
  })
}

test('GET /health 返回运行状态和请求 id', async () => {
  const res = await api('/health')
  assert.equal(res.status, 200)
  assert.ok(res.headers.get('x-request-id'))

  const body = await res.json()
  assert.equal(body.ok, true)
  assert.equal(body.requestId, res.headers.get('x-request-id'))
})

test('GET /api/books 支持分页与关键词', async () => {
  const all = await api('/api/books')
  assert.equal(all.status, 200)
  const page = await all.json()
  assert.equal(page.total, 3)
  assert.equal(page.data.length, 3)

  const search = await api('/api/books?q=node')
  const result = await search.json()
  assert.equal(result.total, 1)
  assert.match(result.data[0].title, /Node\.js/)
})

test('POST /api/books 创建成功并返回 Location', async () => {
  const res = await api('/api/books', {
    method: 'POST',
    body: JSON.stringify({
      title: '重构',
      author: 'Martin Fowler',
      year: 2018,
      tags: ['工程', '重构'],
    }),
  })

  assert.equal(res.status, 201)
  const book = await res.json()
  assert.equal(book.title, '重构')
  assert.equal(res.headers.get('location'), `/api/books/${book.id}`)

  const read = await api(`/api/books/${book.id}`)
  assert.equal(read.status, 200)
  assert.equal((await read.json()).author, 'Martin Fowler')
})

test('POST /api/books 校验失败返回 400 和字段明细', async () => {
  const res = await api('/api/books', {
    method: 'POST',
    body: JSON.stringify({ title: '', author: '某人', year: 3000 }),
  })

  assert.equal(res.status, 400)
  const body = await res.json()
  assert.equal(body.error, 'BAD_REQUEST')
  assert.equal(body.details.length, 2)
})

test('PATCH /api/books/:id 只更新传入字段', async () => {
  const list = await (await api('/api/books')).json()
  const target = list.data[0]

  const res = await api(`/api/books/${target.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ year: 2024 }),
  })

  assert.equal(res.status, 200)
  const updated = await res.json()
  assert.equal(updated.year, 2024)
  assert.equal(updated.title, target.title)
})

test('DELETE /api/books/:id 返回 204，再取为 404', async () => {
  const list = await (await api('/api/books')).json()
  const target = list.data[0]

  const removed = await api(`/api/books/${target.id}`, { method: 'DELETE' })
  assert.equal(removed.status, 204)

  const read = await api(`/api/books/${target.id}`)
  assert.equal(read.status, 404)
})

test('未知路由返回统一 JSON 404', async () => {
  const res = await api('/api/nope')
  assert.equal(res.status, 404)
  const body = await res.json()
  assert.equal(body.error, 'NOT_FOUND')
})
