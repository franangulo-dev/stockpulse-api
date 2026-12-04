import { AppError } from '../utils/errors.js'

export const errorHandler = (error, req, res, next) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      error: error.message,
      code: error.code,
      ...(error.details && { details: error.details })
    })
  }
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Resource already exists', code: 'CONFLICT' })
  }
  if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ error: 'Cannot delete resource with existing movements', code: 'CONFLICT' })
  }
  if (error.status === 400 && 'body' in error) {
    return res.status(400).json({ error: 'Invalid JSON payload', code: 'BAD_REQUEST' })
  }
  console.error(error)
  return res.status(500).json({ error: 'Internal server error' })
}
