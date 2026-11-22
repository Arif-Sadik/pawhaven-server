import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { env } from './env.js'

let adminAuth = null

export function isFirebaseAdminConfigured() {
  return Boolean(
    env.firebaseProjectId && env.firebaseClientEmail && env.firebasePrivateKey,
  )
}

export function getAdminAuth() {
  if (!isFirebaseAdminConfigured()) return null
  if (adminAuth) return adminAuth

  const app =
    getApps().length > 0
      ? getApps()[0]
      : initializeApp({
          credential: cert({
            projectId: env.firebaseProjectId,
            clientEmail: env.firebaseClientEmail,
            privateKey: env.firebasePrivateKey,
          }),
        })

  adminAuth = getAuth(app)
  return adminAuth
}
