import jwt from 'jsonwebtoken'
import { SECRET_JWT_KEY } from '../config/config.js'
import { UnauthorizedError } from '../utils/errors.js'

export const requireAuth = (req, res, next) => {
  const token = req.cookies?.access_token
  if (!token) {
    throw new UnauthorizedError('Authentication required')
  }
  try {
    req.session = jwt.verify(token, SECRET_JWT_KEY)
  } catch {
    throw new UnauthorizedError('Invalid or expired token')
  }
  next()
}
