const DEFAULT_CLIENT_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173']

export function getAllowedOrigins() {
  const configured = process.env.CLIENT_ORIGIN
  if (!configured) return DEFAULT_CLIENT_ORIGINS
  return configured
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean)
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || '',
  dbName: process.env.DB_NAME || 'petAdoptionDB',
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',
  firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
  firebasePrivateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
  seedOwnerUid: process.env.SEED_OWNER_UID || '',
  seedOwnerEmail: process.env.SEED_OWNER_EMAIL || '',
}

export function validateEnv() {
  const missing = []
  if (!env.mongoUri) missing.push('MONGODB_URI')
  if (!env.firebaseProjectId) missing.push('FIREBASE_PROJECT_ID')
  if (!env.firebaseClientEmail) missing.push('FIREBASE_CLIENT_EMAIL')
  if (!env.firebasePrivateKey) missing.push('FIREBASE_PRIVATE_KEY')

  if (missing.length > 0) {
    console.warn(
      `Missing environment variables: ${missing.join(', ')}. ` +
        'Database and authenticated routes will be unavailable until they are configured.',
    )
  }

  if (env.nodeEnv === 'production' && !process.env.CLIENT_ORIGIN) {
    console.warn(
      'CLIENT_ORIGIN is not set in production. Only local development origins will be allowed.',
    )
  }

  return missing
}
