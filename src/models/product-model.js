import crypto from 'node:crypto'
import { pool } from '../config/db.js'

export class ProductModel {
  static async create ({ sku, name, min_stock: minStock, price_cents: priceCents }) {
    const id = crypto.randomUUID()
    await pool.query(
    `INSERT INTO products (id, sku, name, min_stock, price_cents)
     VALUES (UUID_TO_BIN(?), ?, ?, ?, ?);`,
    [id, sku, name, minStock, priceCents]
    )
    return await this.getById(id)
  }

  static async getAll ({ search, lowStock, page, limit }) {
    const conditions = []
    const params = []
    if (search) {
      conditions.push('(name LIKE ? OR sku LIKE ?)')
      params.push(`%${search}%`, `%${search}%`)
    }
    if (lowStock) {
      conditions.push('current_stock <= min_stock')
    }
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    const offset = (page - 1) * limit
    const [products] = await pool.query(`
        SELECT BIN_TO_UUID(id) AS id, sku, name, current_stock, min_stock,
       price_cents, created_at, updated_at FROM products ${whereClause}
       ORDER BY created_at DESC LIMIT ? OFFSET ?`, [...params, limit, offset])
    return products
  }

  static async getById (id) {
    const [products] = await pool.query(
      `SELECT BIN_TO_UUID(id) AS id, sku, name, current_stock, min_stock,
       price_cents, created_at, updated_at FROM products WHERE id = UUID_TO_BIN(?);`,
      [id]
    )
    return products[0] || null
  }

  static async update (id, data) {
    const entries = Object.entries(data)
    const fields = entries.map(([key]) => `${key} = ?`)
    const values = entries.map(([, value]) => value)

    const [result] = await pool.query(`UPDATE products SET ${fields.join(', ')} WHERE id = UUID_TO_BIN(?);`, [...values, id])
    if (result.affectedRows === 0) { return null }
    return await this.getById(id)
  }

  static async delete (id) {
    const [result] = await pool.query(
      'DELETE FROM products WHERE id = UUID_TO_BIN(?);',
      [id]
    )
    return result.affectedRows > 0
  }
}
