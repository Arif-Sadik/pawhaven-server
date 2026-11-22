import { Router } from 'express'
import { getPetsCollection, getRequestsCollection } from '../db/collections.js'
import { requireAuth } from '../middleware/auth.js'
import { asyncHandler, ApiError, sendSuccess } from '../utils/http.js'
import { toObjectId } from '../utils/objectId.js'
import {
  parsePickupDate,
  validateRequestMessage,
} from '../validators/adoptionRequest.js'

const router = Router()

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const petId = toObjectId(req.body.petId, 'pet id')
    const pickupDate = parsePickupDate(req.body.pickupDate)
    const message = validateRequestMessage(req.body.message)

    const pet = await getPetsCollection().findOne({ _id: petId })
    if (!pet) {
      throw new ApiError(404, 'Pet not found.')
    }
    if (pet.ownerUid === req.user.uid) {
      throw new ApiError(403, 'You cannot submit an adoption request for your own pet.')
    }
    if (pet.status !== 'available') {
      throw new ApiError(409, 'This pet is not available for adoption.')
    }

    const requests = getRequestsCollection()
    const existing = await requests.findOne({
      petId,
      userUid: req.user.uid,
      status: 'pending',
    })
    if (existing) {
      throw new ApiError(409, 'You already have a pending request for this pet.')
    }

    const now = new Date()
    const request = {
      petId,
      petName: pet.name,
      ownerUid: pet.ownerUid,
      ownerEmail: pet.ownerEmail,
      userUid: req.user.uid,
      userName: req.user.name || req.user.email.split('@')[0] || 'PawHaven user',
      userEmail: req.user.email,
      pickupDate,
      message,
      status: 'pending',
      requestDate: now,
    }

    const result = await requests.insertOne(request)
    return sendSuccess(res, { ...request, _id: result.insertedId }, 201)
  }),
)

export default router
