export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next)
  }
}

export function sendSuccess(res, data, status = 200) {
  return res.status(status).json({ success: true, data })
}
