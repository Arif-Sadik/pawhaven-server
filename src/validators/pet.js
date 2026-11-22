import { ApiError } from '../utils/http.js'

export const SPECIES_OPTIONS = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Other']
export const GENDER_OPTIONS = ['Male', 'Female', 'Unknown']

function requiredText(body, key, label, { min = 1, max = 1000 } = {}) {
  const value = typeof body[key] === 'string' ? body[key].trim() : ''
  if (!value) {
    throw new ApiError(400, `${label} is required.`)
  }
  if (value.length < min) {
    throw new ApiError(400, `${label} must be at least ${min} characters.`)
  }
  if (value.length > max) {
    throw new ApiError(400, `${label} must be ${max} characters or fewer.`)
  }
  return value
}

function requiredNumber(body, key, label) {
  const raw = body[key]
  if (raw === '' || raw === null || raw === undefined) {
    throw new ApiError(400, `${label} is required.`)
  }
  const value = Number(raw)
  if (!Number.isFinite(value)) {
    throw new ApiError(400, `${label} must be a valid number.`)
  }
  if (value < 0) {
    throw new ApiError(400, `${label} cannot be negative.`)
  }
  return value
}

function validateImageUrl(value) {
  let url
  try {
    url = new URL(value)
  } catch {
    throw new ApiError(400, 'Image URL must be a valid URL.')
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new ApiError(400, 'Image URL must start with http:// or https://.')
  }
  return value
}

function validateSpecies(value) {
  if (!SPECIES_OPTIONS.includes(value)) {
    throw new ApiError(400, `Species must be one of: ${SPECIES_OPTIONS.join(', ')}.`)
  }
  return value
}

function validateGender(value) {
  if (!GENDER_OPTIONS.includes(value)) {
    throw new ApiError(400, `Gender must be one of: ${GENDER_OPTIONS.join(', ')}.`)
  }
  return value
}

export function buildPetUpdatePayload(body = {}) {
  const updates = {}

  if ('name' in body) updates.name = requiredText(body, 'name', 'Pet name', { max: 80 })
  if ('species' in body) {
    updates.species = validateSpecies(requiredText(body, 'species', 'Species', { max: 40 }))
  }
  if ('breed' in body) updates.breed = requiredText(body, 'breed', 'Breed', { max: 80 })
  if ('age' in body) updates.age = requiredNumber(body, 'age', 'Age')
  if ('gender' in body) {
    updates.gender = validateGender(requiredText(body, 'gender', 'Gender', { max: 20 }))
  }
  if ('image' in body) {
    updates.image = validateImageUrl(
      requiredText(body, 'image', 'Image URL', { max: 2000 }),
    )
  }
  if ('healthStatus' in body) {
    updates.healthStatus = requiredText(body, 'healthStatus', 'Health status', {
      max: 300,
    })
  }
  if ('vaccinationStatus' in body) {
    updates.vaccinationStatus = requiredText(
      body,
      'vaccinationStatus',
      'Vaccination status',
      { max: 300 },
    )
  }
  if ('location' in body) {
    updates.location = requiredText(body, 'location', 'Location', { max: 150 })
  }
  if ('adoptionFee' in body) {
    updates.adoptionFee = requiredNumber(body, 'adoptionFee', 'Adoption fee')
  }
  if ('description' in body) {
    updates.description = requiredText(body, 'description', 'Description', {
      min: 20,
      max: 2000,
    })
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'No editable fields were provided.')
  }

  return updates
}

export function buildPetPayload(body = {}) {
  const species = requiredText(body, 'species', 'Species', { max: 40 })
  if (!SPECIES_OPTIONS.includes(species)) {
    throw new ApiError(400, `Species must be one of: ${SPECIES_OPTIONS.join(', ')}.`)
  }

  const gender = requiredText(body, 'gender', 'Gender', { max: 20 })
  if (!GENDER_OPTIONS.includes(gender)) {
    throw new ApiError(400, `Gender must be one of: ${GENDER_OPTIONS.join(', ')}.`)
  }

  return {
    name: requiredText(body, 'name', 'Pet name', { max: 80 }),
    species,
    breed: requiredText(body, 'breed', 'Breed', { max: 80 }),
    age: requiredNumber(body, 'age', 'Age'),
    gender,
    image: validateImageUrl(requiredText(body, 'image', 'Image URL', { max: 2000 })),
    healthStatus: requiredText(body, 'healthStatus', 'Health status', { max: 300 }),
    vaccinationStatus: requiredText(body, 'vaccinationStatus', 'Vaccination status', {
      max: 300,
    }),
    location: requiredText(body, 'location', 'Location', { max: 150 }),
    adoptionFee: requiredNumber(body, 'adoptionFee', 'Adoption fee'),
    description: requiredText(body, 'description', 'Description', { min: 20, max: 2000 }),
  }
}
