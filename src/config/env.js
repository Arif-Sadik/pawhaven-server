const DEFAULT_CLIENT_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173']

export function getAllowedOrigins() {
  const configured = process.env.CLIENT_ORIGIN
  if (!configured) return DEFAULT_CLIENT_ORIGINS
  return configured
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || '',
  dbName: process.env.DB_NAME || 'petAdoptionDB',
}
