import { Router } from 'express'
import {
  createBook,
  findBook,
  listBooks,
  removeBook,
  updateBook,
} from '../data/store.js'
import { HttpError } from '../http-error.js'
import { parseBookInput } from '../validation.js'

const router = Router()

function positiveInt(value, fallback, max) {
  const parsed = Number.parseInt(String(value ?? ''), 10)
  if (!Number.isFinite(parsed) || parsed < 1) return fallback
  return Math.min(parsed, max)
}

router.get('/', (req, res) => {
  const page = positiveInt(req.query.page, 1, 1000)
  const pageSize = positiveInt(req.query.pageSize, 5, 50)
  const q = typeof req.query.q === 'string' ? req.query.q : ''

  res.json(listBooks({ q, page, pageSize }))
})

router.get('/:id', (req, res) => {
  const book = findBook(req.params.id)
  if (!book) throw new HttpError(404, '这本书不存在')
  res.json(book)
})

router.post('/', (req, res) => {
  const input = parseBookInput(req.body)
  const book = createBook(input)

  res
    .status(201)
    .location(`/api/books/${book.id}`)
    .json(book)
})

router.patch('/:id', (req, res) => {
  const patch = parseBookInput(req.body, { partial: true })
  const book = updateBook(req.params.id, patch)
  if (!book) throw new HttpError(404, '这本书不存在')
  res.json(book)
})

router.delete('/:id', (req, res) => {
  const removed = removeBook(req.params.id)
  if (!removed) throw new HttpError(404, '这本书不存在')
  res.status(204).end()
})

export default router
