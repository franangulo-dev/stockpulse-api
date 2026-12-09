import { validateCreateMovement, validateMovementQuery } from '../schemas/movement-schema.js'
import { ValidationError } from '../utils/errors.js'

export class MovementController {
  constructor ({ movementModel }) {
    this.movementModel = movementModel
  }

  create = async (req, res) => {
    const validation = validateCreateMovement(req.body)
    if (!validation.success) {
      throw new ValidationError(validation.error.issues.map(i => i.message).join(', '))
    }
    const movement = await this.movementModel.create({ ...validation.data, user_id: req.session.id })
    res.status(201).json({ movement })
  }

  getAll = async (req, res) => {
    const validation = validateMovementQuery(req.query)
    if (!validation.success) {
      throw new ValidationError(validation.error.issues.map(i => i.message).join(', '))
    }
    const movements = await this.movementModel.getAll(validation.data)
    res.status(200).json({ movements })
  }
}
