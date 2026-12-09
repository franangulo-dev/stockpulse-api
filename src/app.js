import express from 'express'
import cookieParser from 'cookie-parser'
import { corsMiddleware } from './middlewares/cors.js'
import { errorHandler } from './middlewares/error-handler.js'
import { NotFoundError } from './utils/errors.js'
import { createAuthRouter } from './routes/auth-routes.js'
import { createProductRouter } from './routes/product-routes.js'
import { createMovementRouter } from './routes/movement-routes.js'

export const createApp = ({ userModel, productModel, movementModel }) => {
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json())
  app.use(cookieParser())
  app.use(corsMiddleware())
  app.get('/health', (req, res) =>
    res.status(200).json({ status: 'ok' }))
  app.use('/auth', createAuthRouter({ userModel }))
  app.use('/products', createProductRouter({ productModel }))
  app.use('/movements', createMovementRouter({ movementModel }))
  app.use((req, res, next) => next(new NotFoundError('Route not found')))
  app.use(errorHandler)

  return app
}
