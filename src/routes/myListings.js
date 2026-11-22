import { Router } from 'express'
import { getPetsCollection } from '../db/collections.js'
import { requireAuth } from '../middleware/auth.js'
import { asyncHandler, sendSuccess } from '../utils/http.js'

const router = Router()

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const listings = await getPetsCollection()
      .find({ ownerUid: req.user.uid })
      .sort({ createdAt: -1, _id: -1 })
      .toArray()
    return sendSuccess(res, listings)
  }),
)

export default router
