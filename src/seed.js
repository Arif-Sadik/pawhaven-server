import 'dotenv/config'
import { connectToDatabase, closeDatabase } from './config/db.js'
import { env, validateEnv } from './config/env.js'
import { seedPets } from './data/seedPets.js'

async function main() {
  validateEnv()

  if (!env.seedOwnerUid || !env.seedOwnerEmail) {
    console.error(
      'Cannot run the seed script without SEED_OWNER_UID and SEED_OWNER_EMAIL for a real Firebase test owner.',
    )
    process.exitCode = 1
    return
  }

  const db = await connectToDatabase()

  if (!db) {
    console.error('Cannot run the seed script without MONGODB_URI.')
    process.exitCode = 1
    return
  }

  const pets = db.collection('pets')
  const now = new Date()

  const operations = seedPets.map((pet) => ({
    updateOne: {
      filter: { seedKey: pet.seedKey },
      update: {
        $set: {
          ...pet,
          ownerUid: env.seedOwnerUid,
          ownerEmail: env.seedOwnerEmail,
          isSeed: true,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      upsert: true,
    },
  }))

  const result = await pets.bulkWrite(operations)
  console.log(
    `Seed complete: ${result.upsertedCount} inserted, ${result.modifiedCount} updated.`,
  )
  console.log(`Seeded pets are owned by ${env.seedOwnerEmail}.`)
}

main()
  .catch((error) => {
    console.error('Seed script failed:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await closeDatabase()
  })
