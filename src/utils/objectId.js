import { ObjectId } from 'mongodb'
import { ApiError } from './http.js'

export function toObjectId(value, label = 'id') {
  if (!ObjectId.isValid(value)) {
    throw new ApiError(400, `Invalid ${label}.`)
  }
  return new ObjectId(value)
}
