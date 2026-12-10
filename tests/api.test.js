/* global describe, test, expect, beforeAll, afterAll */

import { createApp } from '../src/app.js'
import { MovementModel } from '../src/models/movement-model.js'
import { ProductModel } from '../src/models/product-model.js'
import { UserModel } from '../src/models/user-model.js'
import { pool } from '../src/config/db.js'
const app = createApp({ movementModel: MovementModel, productModel: ProductModel, userModel: UserModel })

describe('Authentication & Role-Based Access Control', () => {
  let server
  let baseUrl
  let authCookie
  let adminCookie
  let productId
  beforeAll(async () => {
    server = app.listen(0)
    const { port } = server.address()
    baseUrl = `http://localhost:${port}`
    await pool.query('DELETE FROM stock_movements')
    await pool.query('DELETE FROM products')
    await pool.query('DELETE FROM users')
  })

  afterAll(async () => {
    await pool.query('DELETE FROM stock_movements')
    await pool.query('DELETE FROM products')
    await pool.query('DELETE FROM users')
    server.close()
    await pool.end()
  })

  test('GET /products whitout cookie returns 401 Unauthorized', async () => {
    const res = await fetch(`${baseUrl}/products`, {
      method: 'GET'
    })
    expect(res.status).toBe(401)
  })

  test('POST /auth/register creates a user without exposing hashed password', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'picker_test', password: 'password123' })
    })
    const data = await res.json()
    expect(res.status).toBe(201)
    expect(data.user.role).toBe('picker')
    expect(data.user.password_hash).toBeUndefined()
  })

  test('POST /auth/login issues an HttpOnly JWT cookie (200)', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'picker_test', password: 'password123' })
    })
    authCookie = res.headers.get('set-cookie')
    expect(res.status).toBe(200)
    expect(authCookie).toContain('HttpOnly')
  })

  test('POST /products do not allow to creat product without permission (403)', async () => {
    const res = await fetch(`${baseUrl}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: authCookie },
      body: JSON.stringify({ sku: 'FIL-001', name: 'Oil filter', min_stock: 5, price_cents: 1500 })
    })
    expect(res.status).toBe(403)
  })

  test('POST /auth/login Admin user can create a product with initial stock 0 (201)', async () => {
    await pool.query('UPDATE users SET role = \'admin\' WHERE username = ?', ['picker_test'])
    let res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'picker_test', password: 'password123' })
    })
    adminCookie = res.headers.get('set-cookie')
    res = await fetch(`${baseUrl}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ sku: 'FIL-001', name: 'Oil filter', min_stock: 5, price_cents: 1500 })
    })
    const data = await res.json()
    expect(res.status).toBe(201)
    expect(data.product.current_stock).toBe(0)
    productId = data.product.id
  })

  test('POST & GET /movements update stock atomically and return JOIN history (201, 200)', async () => {
    let res = await fetch(`${baseUrl}/movements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ product_id: productId, type: 'IN', quantity: 10, reason: 'Provider purchase' })
    })
    const data = await res.json()
    expect(res.status).toBe(201)
    expect(data.movement.current_stock === 10).toBe(true)

    res = await fetch(`${baseUrl}/movements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ product_id: productId, type: 'OUT', quantity: 4, reason: 'Counter sale' })
    })
    const outData = await res.json()
    expect(res.status).toBe(201)
    expect(outData.movement.current_stock).toBe(6)

    res = await fetch(`${baseUrl}/movements?product_id=${productId}`, {
      method: 'GET',
      headers: { Cookie: adminCookie }
    })
    const historyData = await res.json()
    expect(res.status).toBe(200)
    expect(historyData.movements.length).toBe(2)
  })

  test('POST /movements rejects negative stock and leaves product unchanged (400)', async () => {
    let res = await fetch(`${baseUrl}/movements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ product_id: productId, type: 'OUT', quantity: 20, reason: 'Impossible sale' })
    })
    expect(res.status).toBe(400)
    expect(res.status).toBe(400)
    res = await fetch(`${baseUrl}/products/${productId}`,
      { headers: { Cookie: adminCookie } }
    )
    const prodData = await res.json()
    expect(prodData.product.current_stock).toBe(6)
  })

  test('DELETE /products/:id blocks deletion when product has movements (409)', async () => {
    const res = await fetch(`${baseUrl}/products/${productId}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie }
    })
    expect(res.status).toBe(409)
  })
})
