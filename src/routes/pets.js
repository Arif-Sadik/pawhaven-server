import { Router } from 'express'
import { getPetsCollection } from '../db/collections.js'
import { requireAuth } from '../middleware/auth.js'
import { asyncHandler, ApiError, sendSuccess } from '../utils/http.js'
import { toObjectId } from '../utils/objectId.js'
import { buildPetPayload } from '../validators/pet.js'

const router = Router()

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const pets = await getPetsCollection()
      .find({})
      .sort({ createdAt: -1, _id: -1 })
      .toArray()
    return sendSuccess(res, pets)
  }),
)

router.get(
  '/featured',
  asyncHandler(async (req, res) => {
    const pets = await getPetsCollection()
      .find({ status: 'available' })
      .sort({ createdAt: -1, _id: -1 })
      .limit(6)
      .toArray()
    return sendSuccess(res, pets)
  }),
)


router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!req.user.email) {
      throw new ApiError(400, 'A verified email address is required to create a listing.')
    }

    const payload = buildPetPayload(req.body)
    const now = new Date()
    const pet = {
      ...payload,
      ownerUid: req.user.uid,
      ownerEmail: req.user.email,
      status: 'available',
      createdAt: now,
      updatedAt: now,
    }

    const result = await getPetsCollection().insertOne(pet)
    return sendSuccess(res, { ...pet, _id: result.insertedId }, 201)
  }),
)

router.get(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id, 'pet id')
    const pet = await getPetsCollection().findOne({ _id: id })
    if (!pet) {
      throw new ApiError(404, 'Pet not found.')
    }
    return sendSuccess(res, pet)
  }),
)

export default router
