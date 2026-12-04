export class AppError extends Error {
  constructor (message, statusCode, code = 'INTERNAL_ERROR', isOperational = true) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = isOperational
    this.code = code
    this.name = this.constructor.name
    Error.captureStackTrace(this, this.constructor)
  }
}

export class ValidationError extends AppError {
  constructor (message = 'Validation error', details = null) {
    super(message, 400, 'BAD_REQUEST')
    this.details = details
  }
}
export class UnauthorizedError extends AppError {
  constructor (message = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED')
  }
}
export class ForbiddenError extends AppError {
  constructor (message = 'Forbidden') {
    super(message, 403, 'FORBIDDEN')
  }
}
export class NotFoundError extends AppError {
  constructor (message = 'Resource not found') {
    super(message, 404, 'NOT_FOUND')
  }
}
export class ConflictError extends AppError {
  constructor (message = 'Resource already exists') {
    super(message, 409, 'CONFLICT')
  }
}
