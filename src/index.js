import 'dotenv/config'
import app from './app.js'
import { connectToDatabase, closeDatabase } from './config/db.js'
import { env, validateEnv } from './config/env.js'

async function start() {
  validateEnv()

  try {
    await connectToDatabase()
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message)
    console.error('The server will still start so the health endpoint remains available.')
  }

  const server = app.listen(env.port, () => {
    console.log(`PawHaven server listening on port ${env.port}`)
  })

  const shutdown = async () => {
    server.close(async () => {
      await closeDatabase()
      process.exit(0)
    })
  }

  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

start()
