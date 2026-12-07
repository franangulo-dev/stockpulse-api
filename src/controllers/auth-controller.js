import { validateRegister, validateLogin } from '../schemas/auth-schema.js'
import jwt from 'jsonwebtoken'
import { SECRET_JWT_KEY } from '../config/config.js'
import { ValidationError, UnauthorizedError, NotFoundError } from '../utils/errors.js'
import bcrypt from 'bcrypt'

export class AuthController {
  constructor ({ userModel }) {
    this.userModel = userModel
  }

  register = async (req, res) => {
    const validation = validateRegister(req.body)
    if (!validation.success) {
      throw new ValidationError(validation.error.issues.map(i => i.message).join(', '))
    }
    const user = await this.userModel.create(validation.data)
    res.status(201).json({ user })
  }

  login = async (req, res) => {
    const validation = validateLogin(req.body)
    if (!validation.success) {
      throw new ValidationError(validation.error.issues.map(i => i.message).join(', '))
    }
    const user = await this.userModel.findByUsername(validation.data.username)
    if (!user || !(await bcrypt.compare(validation.data.password, user.password_hash))) { throw new UnauthorizedError('Invalid credentials') }
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role },
      SECRET_JWT_KEY, { expiresIn: '1h' })
    res.cookie('access_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 1000 * 60 * 60
    })
    res.status(200).json({ user: { id: user.id, username: user.username, role: user.role } })
  }

  logout = (req, res) => {
    res.clearCookie('access_token')
    res.status(200).json({ message: 'Logged out successfully' })
  }

  me = async (req, res) => {
    const user = await this.userModel.findById(req.session.id)
    if (!user) { throw new NotFoundError('User not found') }
    res.status(200).json({ user })
  }
}
