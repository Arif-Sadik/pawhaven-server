import { Router } from 'express'
import { getPetsCollection, getRequestsCollection } from '../db/collections.js'
import { requireAuth } from '../middleware/auth.js'
import { asyncHandler, ApiError, sendSuccess } from '../utils/http.js'
import { toObjectId } from '../utils/objectId.js'
import { buildPetPayload, buildPetUpdatePayload } from '../validators/pet.js'

const router = Router()

const PUBLIC_PET_PROJECTION = { ownerUid: 0, ownerEmail: 0 }

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const pets = await getPetsCollection()
      .find({}, { projection: PUBLIC_PET_PROJECTION })
      .sort({ createdAt: -1, _id: -1 })
      .toArray()
    return sendSuccess(res, pets)
  }),
)

router.get(
  '/featured',
  asyncHandler(async (req, res) => {
    const pets = await getPetsCollection()
      .find({ status: 'available' }, { projection: PUBLIC_PET_PROJECTION })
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
  '/:id/requests',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id, 'pet id')
    const pet = await getPetsCollection().findOne(
      { _id: id },
      { projection: { ownerUid: 1 } },
    )
    if (!pet) {
      throw new ApiError(404, 'Pet not found.')
    }
    if (pet.ownerUid !== req.user.uid) {
      throw new ApiError(403, 'You can only view requests for your own listings.')
    }

    const requests = await getRequestsCollection()
      .find({ petId: id })
      .sort({ requestDate: -1, _id: -1 })
      .toArray()
    return sendSuccess(res, requests)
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

router.patch(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id, 'pet id')
    const updates = buildPetUpdatePayload(req.body)
    updates.updatedAt = new Date()

    const updated = await getPetsCollection().findOneAndUpdate(
      { _id: id, ownerUid: req.user.uid },
      { $set: updates },
      { returnDocument: 'after', includeResultMetadata: false },
    )

    if (!updated) {
      const existing = await getPetsCollection().findOne(
        { _id: id },
        { projection: { ownerUid: 1 } },
      )
      if (!existing) {
        throw new ApiError(404, 'Pet not found.')
      }
      throw new ApiError(403, 'You can only update your own listings.')
    }

    return sendSuccess(res, updated)
  }),
)

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id, 'pet id')
    const pets = getPetsCollection()
    const pet = await pets.findOne({ _id: id }, { projection: { ownerUid: 1, name: 1 } })

    if (!pet) {
      throw new ApiError(404, 'Pet not found.')
    }
    if (pet.ownerUid !== req.user.uid) {
      throw new ApiError(403, 'You can only delete your own listings.')
    }

    const approvedRequest = await getRequestsCollection().findOne({
      petId: id,
      status: 'approved',
    })
    if (approvedRequest) {
      throw new ApiError(
        409,
        'This pet has an approved adoption request and cannot be deleted.',
      )
    }

    await pets.deleteOne({ _id: id, ownerUid: req.user.uid })
    await getRequestsCollection().deleteMany({ petId: id })

    return sendSuccess(res, { deletedId: id.toString() })
  }),
)

export default router
