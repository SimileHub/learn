import { HttpError } from './http-error.js'

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * 校验并规范化书籍输入。
 * partial=true 时用于 PATCH，只处理请求里出现的字段。
 */
export function parseBookInput(body, { partial = false } = {}) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, '请求体必须是一个 JSON 对象')
  }

  const output = {}
  const errors = []

  if (!partial || 'title' in body) {
    const title = text(body.title)
    if (title.length < 1 || title.length > 80) {
      errors.push({ field: 'title', message: '标题长度需要在 1–80 之间' })
    } else {
      output.title = title
    }
  }

  if (!partial || 'author' in body) {
    const author = text(body.author)
    if (author.length < 1 || author.length > 60) {
      errors.push({ field: 'author', message: '作者长度需要在 1–60 之间' })
    } else {
      output.author = author
    }
  }

  if (!partial || 'year' in body) {
    const year = Number(body.year)
    if (!Number.isInteger(year) || year < 1000 || year > 2100) {
      errors.push({ field: 'year', message: '年份需要是 1000–2100 的整数' })
    } else {
      output.year = year
    }
  }

  if ('tags' in body) {
    if (!Array.isArray(body.tags) || body.tags.length > 6) {
      errors.push({ field: 'tags', message: 'tags 最多 6 个字符串' })
    } else {
      const tags = body.tags.map(text).filter(Boolean)
      if (tags.some((tag) => tag.length > 20)) {
        errors.push({ field: 'tags', message: '单个标签不超过 20 个字符' })
      } else {
        output.tags = [...new Set(tags)]
      }
    }
  } else if (!partial) {
    output.tags = []
  }

  if (errors.length > 0) {
    throw new HttpError(400, '请求数据不合法', errors)
  }

  if (partial && Object.keys(output).length === 0) {
    throw new HttpError(400, '没有可更新的字段')
  }

  return output
}
