import 'dotenv/config'
import { connectToDatabase, closeDatabase } from './config/db.js'
import { validateEnv } from './config/env.js'
import { seedPets } from './data/seedPets.js'

const DEMO_OWNER = {
  ownerUid: 'seed-demo-owner',
  ownerEmail: 'demo@pawhaven.example',
}

async function main() {
  validateEnv()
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
          ...DEMO_OWNER,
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
  console.log('Seeded pets are demonstration records owned by demo@pawhaven.example.')
}

main()
  .catch((error) => {
    console.error('Seed script failed:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await closeDatabase()
  })
