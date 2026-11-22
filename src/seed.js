import 'dotenv/config'
import { connectToDatabase, closeDatabase } from './config/db.js'
import { validateEnv } from './config/env.js'

async function main() {
  validateEnv()
  const db = await connectToDatabase()

  if (!db) {
    console.error('Cannot run the seed script without MONGODB_URI.')
    process.exitCode = 1
    return
  }

  console.log('Seed foundation is ready. Sample pet records are added with the pet APIs milestone.')
}

main()
  .catch((error) => {
    console.error('Seed script failed:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await closeDatabase()
  })
