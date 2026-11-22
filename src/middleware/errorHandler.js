export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err)
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Request body must be valid JSON.',
    })
  }

  const status = err.status || err.statusCode || 500
  const message =
    status >= 500 ? 'Something went wrong on the server' : err.message

  if (status >= 500) {
    console.error('Unhandled server error:', err.message)
  }

  return res.status(status).json({ success: false, message })
}
