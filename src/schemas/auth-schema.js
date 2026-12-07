import z from 'zod'

const registerSchema = z.object({
  username: z.string({
    error: 'Username is required and must be a string'
  }).trim().min(3, 'Username must be at least 3 characters')
    .max(50, 'Username must be a maximum of 50 characters'),
  password: z.string({
    error: 'Password is required and must be a string'
  }).min(8, 'Password must be at least 8 characters')
    .max(100, 'Password must be a maximum of 100 characters')
})

const loginSchema = z.object({
  username: z.string({
    error: 'Username is required and must be a string'
  }).trim().min(1, 'Username is required'),
  password: z.string({
    error: 'Password is required and must be a string'
  }).min(1, 'Password is required')
})

function validateRegister (input) {
  return registerSchema.safeParse(input)
}
function validateLogin (input) {
  return loginSchema.safeParse(input)
}
export { validateRegister, validateLogin }
