import { HttpError } from '../http-error.js'

export function notFound(req, res) {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: `找不到 ${req.method} ${req.originalUrl}`,
    requestId: req.id,
  })
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)

  const status = Number.isInteger(err.status) ? err.status : 500
  if (status >= 500) console.error(`[${req.id}]`, err)

  res.status(status).json({
    error: status >= 500 ? 'INTERNAL_ERROR' : 'BAD_REQUEST',
    message: status >= 500 ? '服务器内部错误' : err.message,
    details: err instanceof HttpError ? err.details : undefined,
    requestId: req.id,
  })
}
