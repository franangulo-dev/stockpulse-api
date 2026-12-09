import crypto from 'node:crypto'
import { pool } from '../config/db.js'
import { NotFoundError, ValidationError } from '../utils/errors.js'

export class MovementModel {
  static async create ({ product_id: productId, user_id: userId, type, quantity, reason }) {
    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      const [products] = await connection.query(
        'SELECT current_stock FROM products WHERE id = UUID_TO_BIN(?) FOR UPDATE',
        [productId]
      )
      if (products.length === 0) {
        throw new NotFoundError('Product not found')
      }
      if (type === 'OUT' && products[0].current_stock < quantity) {
        throw new ValidationError('Insufficient stock for this operation')
      }
      const newStock = type === 'IN' ? products[0].current_stock + quantity : products[0].current_stock - quantity
      await connection.query('UPDATE products SET current_stock = ? WHERE id = UUID_TO_BIN(?)', [newStock, productId])
      const id = crypto.randomUUID()
      await connection.query(`INSERT INTO stock_movements (id, product_id, user_id, type, quantity, reason)
         VALUES (UUID_TO_BIN(?), UUID_TO_BIN(?), UUID_TO_BIN(?), ?, ?, ?)`, [id, productId, userId, type, quantity, reason])
      await connection.commit()
      return { id, product_id: productId, user_id: userId, type, quantity, reason, current_stock: newStock }
    } catch (error) {
      await connection.rollback()
      throw error
    } finally {
      connection.release()
    }
  }

  static async getAll ({ product_id: productId, type, page, limit }) {
    const conditions = []
    const params = []
    if (productId) {
      conditions.push('m.product_id = UUID_TO_BIN(?)')
      params.push(productId)
    }
    if (type) {
      conditions.push('m.type = ?')
      params.push(type)
    }
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    const offset = (page - 1) * limit
    const [movements] = await pool.query(`SELECT BIN_TO_UUID(m.id) AS id, BIN_TO_UUID(m.product_id) AS product_id,
        p.sku, p.name AS product_name, u.username AS performed_by, m.type, m.quantity, m.reason,
        m.created_at FROM stock_movements m INNER JOIN products p ON m.product_id = p.id
        INNER JOIN users u ON m.user_id = u.id ${whereClause} ORDER BY m.created_at DESC LIMIT ? OFFSET ?`, [...params, limit, offset])
    return movements
  }
}
