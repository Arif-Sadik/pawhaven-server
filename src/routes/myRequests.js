import { Router } from 'express'
import { getRequestsCollection } from '../db/collections.js'
import { requireAuth } from '../middleware/auth.js'
import { asyncHandler, sendSuccess } from '../utils/http.js'

const router = Router()

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const requests = await getRequestsCollection()
      .find({ userUid: req.user.uid })
      .sort({ requestDate: -1, _id: -1 })
      .toArray()
    return sendSuccess(res, requests)
  }),
)

export default router
