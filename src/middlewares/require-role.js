import { ForbiddenError, UnauthorizedError } from '../utils/errors.js'

export const requireRole = (allowedRoles = []) => (req, res, next) => {
  if (!req.session) {
    throw new UnauthorizedError('Authentication required')
  }
  if (!allowedRoles.includes(req.session.role)) {
    throw new ForbiddenError('Insufficient permissions')
  }
  next()
}
