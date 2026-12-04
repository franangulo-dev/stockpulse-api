export const PORT = Number(process.env.PORT || 3000)
export const SALT_ROUNDS = Number(process.env.SALT_ROUNDS || 10)
export const DB_HOST = process.env.DB_HOST || 'localhost'
export const DB_USER = process.env.DB_USER || 'root'
export const DB_PORT = Number(process.env.DB_PORT || 3306)
export const DB_PASSWORD = process.env.DB_PASSWORD ?? ''
export const DB_NAME = process.env.DB_NAME || 'stockpulse_db'
export const SECRET_JWT_KEY = process.env.SECRET_JWT_KEY
export const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173').split(',').map(origin => origin.trim())

if (!SECRET_JWT_KEY || SECRET_JWT_KEY.length < 32) {
  throw new Error('SECRET_JWT_KEY is missing or must be at least 32 characters long')
}
