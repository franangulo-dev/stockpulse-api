import z from 'zod'

const createProductSchema = z.object({
  sku: z.string().trim().min(2).max(50).toUpperCase(),
  name: z.string().trim().min(2).max(150),
  min_stock: z.number().int().min(0).default(5),
  price_cents: z.number().int().min(1)
})
const updateProductSchema = z.object({
  sku: z.string().trim().min(2).max(50).toUpperCase(),
  name: z.string().trim().min(2).max(150),
  min_stock: z.number().int().min(0),
  price_cents: z.number().int().min(1)
}).partial().refine(data => Object.keys(data).length > 0, { message: 'At least one field must be provided' })

const productIdSchema = z.object({
  id: z.string().uuid('Invalid product ID format')
})

const productQuerySchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
  lowStock: z.enum(['true', 'false']).transform(val => val === 'true').optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10)
})

function validateCreateProduct (input) {
  return createProductSchema.safeParse(input)
}
function validateUpdateProduct (input) {
  return updateProductSchema.safeParse(input)
}
function validateProductId (input) {
  return productIdSchema.safeParse(input)
}
function validateProductQuery (input) {
  return productQuerySchema.safeParse(input)
}
export { validateCreateProduct, validateUpdateProduct, validateProductId, validateProductQuery }
