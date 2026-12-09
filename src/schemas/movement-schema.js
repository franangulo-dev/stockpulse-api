import z from 'zod'

const createMovementSchema = z.object({
  product_id: z.uuid('Invalid product ID format'),
  type: z.enum(['IN', 'OUT']),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  reason: z.string().trim().min(3).max(255)
})

const movementQuerySchema = z.object({
  product_id: z.uuid().optional(),
  type: z.enum(['IN', 'OUT']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10)
})

function validateCreateMovement (input) {
  return createMovementSchema.safeParse(input)
}
function validateMovementQuery (input) {
  return movementQuerySchema.safeParse(input)
}

export { validateCreateMovement, validateMovementQuery }
