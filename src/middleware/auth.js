import { getAdminAuth, isFirebaseAdminConfigured } from '../config/firebase.js'
import { ApiError } from '../utils/http.js'

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''

  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication is required for this action.',
    })
  }

  const token = header.slice('Bearer '.length).trim()
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token is missing.',
    })
  }

  if (!isFirebaseAdminConfigured()) {
    return res.status(503).json({
      success: false,
      message: 'Authentication service is not configured on the server.',
    })
  }

  try {
    const decoded = await getAdminAuth().verifyIdToken(token)
    req.user = {
      uid: decoded.uid,
      email: decoded.email || '',
      name: decoded.name || '',
      picture: decoded.picture || '',
    }
    return next()
  } catch (error) {
    if (error.code === 'auth/id-token-expired') {
      return next(new ApiError(401, 'Your session has expired. Please sign in again.'))
    }
    if (
      error.code === 'auth/argument-error' ||
      error.code === 'auth/invalid-id-token' ||
      error.code === 'auth/id-token-revoked'
    ) {
      return next(new ApiError(401, 'The authentication token is invalid.'))
    }
    return next(error)
  }
}
