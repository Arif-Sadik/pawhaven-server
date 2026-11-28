import { Router } from 'express'
import { withTransaction } from '../config/db.js'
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

    let result
    try {
      result = await requests.insertOne(request)
    } catch (error) {
      if (error.code === 11000) {
        throw new ApiError(409, 'You already have a pending adoption request for this pet.')
      }
      throw error
    }
    return sendSuccess(res, { ...request, _id: result.insertedId }, 201)
  }),
)

router.patch(
  '/:id/status',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id, 'request id')
    const { status } = req.body

    if (status !== 'approved' && status !== 'rejected') {
      throw new ApiError(400, 'Status must be either approved or rejected.')
    }

    const updated = await withTransaction(async (session) => {
      const requests = getRequestsCollection()
      const pets = getPetsCollection()
      const request = await requests.findOne({ _id: id }, { session })
      if (!request) {
        throw new ApiError(404, 'Adoption request not found.')
      }

      const pet = await pets.findOne({ _id: request.petId }, { session })
      if (!pet) {
        throw new ApiError(404, 'The related pet no longer exists.')
      }
      if (pet.ownerUid !== req.user.uid) {
        throw new ApiError(403, 'Only the pet owner can review adoption requests.')
      }
      if (request.status !== 'pending') {
        throw new ApiError(409, 'This request has already been finalized.')
      }

      if (status === 'approved') {
        const petUpdate = await pets.updateOne(
          { _id: pet._id, ownerUid: req.user.uid, status: 'available' },
          { $set: { status: 'adopted', updatedAt: new Date() } },
          { session },
        )
        if (petUpdate.matchedCount === 0) {
          throw new ApiError(409, 'This pet has already been adopted.')
        }
      }

      const requestUpdate = await requests.updateOne(
        { _id: id, status: 'pending' },
        { $set: { status } },
        { session },
      )
      if (requestUpdate.matchedCount === 0) {
        throw new ApiError(409, 'This request has already been finalized.')
      }

      if (status === 'approved') {
        await requests.updateMany(
          { petId: pet._id, status: 'pending', _id: { $ne: id } },
          { $set: { status: 'rejected' } },
          { session },
        )
      }

      return requests.findOne({ _id: id }, { session })
    })
    return sendSuccess(res, updated)
  }),
)

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id, 'request id')
    const requests = getRequestsCollection()
    const request = await requests.findOne({ _id: id })

    if (!request) {
      throw new ApiError(404, 'Adoption request not found.')
    }
    if (request.userUid !== req.user.uid) {
      throw new ApiError(403, 'You can only cancel your own adoption requests.')
    }
    if (request.status !== 'pending') {
      throw new ApiError(409, 'Only pending requests can be cancelled.')
    }

    await requests.deleteOne({ _id: id, userUid: req.user.uid })
    return sendSuccess(res, { deletedId: id.toString() })
  }),
)

export default router
