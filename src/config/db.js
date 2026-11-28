import { MongoClient } from 'mongodb'
import { env } from './env.js'
import { ensureIndexes } from '../db/indexes.js'

let client = null
let database = null

export async function connectToDatabase() {
  if (database) return database
  if (!env.mongoUri) {
    console.warn('MONGODB_URI is not set. Skipping database connection.')
    return null
  }

  client = new MongoClient(env.mongoUri, { serverSelectionTimeoutMS: 8000 })
  await client.connect()
  database = client.db(env.dbName)
  await ensureIndexes(database)
  console.log(`Connected to MongoDB database: ${env.dbName}`)
  return database
}

export function getDb() {
  if (!database) {
    const error = new Error('Database is not connected. Check the server configuration.')
    error.status = 503
    throw error
  }
  return database
}

export async function withTransaction(work) {
  if (!client || !database) {
    const error = new Error('Database is not connected. Check the server configuration.')
    error.status = 503
    throw error
  }

  const session = client.startSession()
  try {
    return await session.withTransaction(() => work(session))
  } finally {
    await session.endSession()
  }
}

export async function closeDatabase() {
  if (client) {
    await client.close()
    client = null
    database = null
  }
}
