import { validateCreateProduct, validateProductId, validateProductQuery, validateUpdateProduct } from '../schemas/product-schema.js'
import { ValidationError, NotFoundError } from '../utils/errors.js'

export class ProductController {
  constructor ({ productModel }) {
    this.productModel = productModel
  }

  getAll = async (req, res) => {
    const validation = validateProductQuery(req.query)
    if (!validation.success) {
      throw new ValidationError(validation.error.issues.map(i => i.message).join(', '))
    }
    const products = await this.productModel.getAll(validation.data)
    res.status(200).json({ products })
  }

  getById = async (req, res) => {
    const validation = validateProductId(req.params)
    if (!validation.success) {
      throw new ValidationError(validation.error.issues.map(i => i.message).join(', '))
    }
    const product = await this.productModel.getById(validation.data.id)
    if (!product) { throw new NotFoundError('Product Not found ') }
    res.status(200).json({ product })
  }

  create = async (req, res) => {
    const validation = validateCreateProduct(req.body)
    if (!validation.success) {
      throw new ValidationError(validation.error.issues.map(i => i.message).join(', '))
    }
    const product = await this.productModel.create(validation.data)
    res.status(201).json({ product })
  }

  update = async (req, res) => {
    const idValidation = validateProductId(req.params)
    if (!idValidation.success) {
      throw new ValidationError(idValidation.error.issues.map(i => i.message).join(', '))
    }
    const bodyValidation = validateUpdateProduct(req.body)
    if (!bodyValidation.success) {
      throw new ValidationError(bodyValidation.error.issues.map(i => i.message).join(', '))
    }
    const product = await this.productModel.update(idValidation.data.id, bodyValidation.data)
    if (!product) { throw new NotFoundError('Product Not found ') }
    res.status(200).json({ product })
  }

  delete = async (req, res) => {
    const validation = validateProductId(req.params)
    if (!validation.success) {
      throw new ValidationError()
    }
    const deleted = await this.productModel.delete(validation.data.id)
    if (!deleted) { throw new NotFoundError('Product Not found ') }
    res.status(200).json({ message: 'Product deleted successfully' })
  }
}
