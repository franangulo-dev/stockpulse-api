import { Router } from 'express'
import { ProductController } from '../controllers/product-controller.js'
import { requireAuth } from '../middlewares/auth.js'
import { requireRole } from '../middlewares/require-role.js'

export const createProductRouter = ({ productModel }) => {
  const productRouter = Router()
  const productController = new ProductController({ productModel })

  productRouter.use(requireAuth)
  productRouter.get('/', productController.getAll)
  productRouter.get('/:id', productController.getById)
  productRouter.post('/', requireRole(['manager', 'admin']), productController.create)
  productRouter.patch('/:id', requireRole(['manager', 'admin']), productController.update)
  productRouter.delete('/:id', requireRole(['admin']), productController.delete)

  return productRouter
}
