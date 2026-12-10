import crypto from 'node:crypto'
import bcrypt from 'bcrypt'
import { pool } from '../config/db.js'
import { SALT_ROUNDS } from '../config/config.js'

export class UserModel {
  static async create ({ username, password, role = 'picker' }) {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS)
    const id = crypto.randomUUID()

    await pool.query(
      'INSERT INTO users (id, username, password_hash, role) VALUES (UUID_TO_BIN(?), ?, ?, ?);',
      [id, username, hashedPassword, role]
    )
    return { id, username, role }
  }

  static async findByUsername (username) {
    const [users] = await pool.query(
      'SELECT BIN_TO_UUID(id) AS id, username, password_hash, role FROM users where username = ?;',
      [username]
    )
    return users[0] || null
  }

  static async findById (id) {
    const [users] = await pool.query(
      'SELECT BIN_TO_UUID(id) AS id, username, role FROM users where id = UUID_TO_BIN(?);',
      [id]
    )
    return users[0] || null
  }
}
