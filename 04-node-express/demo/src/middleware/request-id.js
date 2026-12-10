import { randomUUID } from 'node:crypto'

/**
 * 给每个请求一个 id：客户端传了就用客户端的，否则生成一个。
 * 出错时把它写回响应，排查线上问题时非常有用。
 */
export function requestId(req, res, next) {
  const incoming = req.get('x-request-id')
  req.id = incoming?.trim() || randomUUID()
  res.set('X-Request-Id', req.id)
  next()
}
