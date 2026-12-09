import { Router } from 'express'
import { MovementController } from '../controllers/movement-controller.js'
import { requireAuth } from '../middlewares/auth.js'

export const createMovementRouter = ({ movementModel }) => {
  const movementRouter = Router()
  const movementController = new MovementController({ movementModel })

  movementRouter.use(requireAuth)
  movementRouter.get('/', movementController.getAll)
  movementRouter.post('/', movementController.create)

  return movementRouter
}
