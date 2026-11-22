import { getDb } from '../config/db.js'

export const COLLECTIONS = {
  pets: 'pets',
  adoptionRequests: 'adoptionRequests',
}

export function getPetsCollection() {
  return getDb().collection(COLLECTIONS.pets)
}

export function getRequestsCollection() {
  return getDb().collection(COLLECTIONS.adoptionRequests)
}
