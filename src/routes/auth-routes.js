import { Router } from 'express'
import { AuthController } from '../controllers/auth-controller.js'
import { requireAuth } from '../middlewares/auth.js'

export const createAuthRouter = ({ userModel }) => {
  const authRouter = Router()
  const authController = new AuthController({ userModel })
  authRouter.post('/register', authController.register)
  authRouter.post('/login', authController.login)
  authRouter.get('/me', requireAuth, authController.me)
  authRouter.post('/logout', authController.logout)

  return authRouter
}
