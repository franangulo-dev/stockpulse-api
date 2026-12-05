import cors from 'cors'
import { ALLOWED_ORIGINS } from '../config/config.js'
import { ForbiddenError } from '../utils/errors.js'

export const corsMiddleware = ({ allowedOrigins = ALLOWED_ORIGINS } = {}) => cors({
  origin: (origin, callback) => {
    if (allowedOrigins.includes(origin)) {
      return callback(null, true)
    }
    if (!origin) {
      return callback(null, true)
    }
    return callback(new ForbiddenError('Not allowed by CORS'))
  },
  credentials: true
})
