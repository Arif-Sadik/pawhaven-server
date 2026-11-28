import { ApiError } from '../utils/http.js'

export function parsePickupDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ApiError(400, 'Pickup date must be a valid date in YYYY-MM-DD format.')
  }

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(0)
  date.setHours(0, 0, 0, 0)
  date.setFullYear(year, month - 1, day)

  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    throw new ApiError(400, 'Pickup date is not a valid calendar date.')
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (date < today) {
    throw new ApiError(400, 'Pickup date cannot be in the past.')
  }

  return date
}

export function validateRequestMessage(value) {
  const message = typeof value === 'string' ? value.trim() : ''
  if (!message) {
    throw new ApiError(400, 'A message is required.')
  }
  if (message.length < 10) {
    throw new ApiError(400, 'Message must be at least 10 characters.')
  }
  if (message.length > 1000) {
    throw new ApiError(400, 'Message must be 1000 characters or fewer.')
  }
  return message
}
