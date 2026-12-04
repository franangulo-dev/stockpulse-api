import mysql from 'mysql2/promise'

import { DB_HOST, DB_PORT, DB_NAME, DB_PASSWORD, DB_USER } from './config.js'

export const pool = mysql.createPool({
  host: DB_HOST,
  user: DB_USER,
  port: DB_PORT,
  password: DB_PASSWORD,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10
})

export async function checkDbConnection () {
  const connection = await pool.getConnection()
  try {
    await connection.ping()
  } finally {
    connection.release()
  }
}
