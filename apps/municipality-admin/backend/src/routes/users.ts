import { Router } from 'express'
import bcrypt from 'bcrypt'
import { query } from '../db'

const router = Router()

// Middleware to check if user is superuser
const isSuperUser = async (req: any, res: any, next: any) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'دسترسی غیرمجاز' })
    }

    const token = authHeader.split(' ')[1]
    
    // Decode JWT (simple decode, in production use proper verification)
    const jwt = require('jsonwebtoken')
    const decoded = jwt.verify(token, (process.env.JWT_SECRET ?? (() => { throw new Error('JWT_SECRET environment variable is not set') })()))
    
    // Check if user is superuser
    const userResult = await query(
      'SELECT username, role FROM users WHERE id = $1',
      [decoded.sub]
    )

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'کاربر یافت نشد' })
    }

    const user = userResult.rows[0]
    
    // Superuser is identified by role = 'superuser'
    if (user.role !== 'superuser') {
      return res.status(403).json({ error: 'فقط سوپر یوزر می‌تواند کاربر جدید ایجاد کند' })
    }

    req.user = user
    next()
  } catch (err) {
    console.error('Auth error:', err)
    res.status(401).json({ error: 'دسترسی غیرمجاز' })
  }
}

// POST /users - Create new user (superuser only)
router.post('/', isSuperUser, async (req, res) => {
  const { name, username, password, role } = req.body as {
    name: string
    username: string
    password: string
    role: 'superuser' | 'normaluser' | 'operator'
  }

  try {
    // Validate input
    if (!name || !username || !password || !role) {
      return res.status(400).json({ error: 'همه فیلدها الزامی است' })
    }

    if (!['superuser', 'normaluser', 'operator'].includes(role)) {
      return res.status(400).json({ error: 'نقش نامعتبر است' })
    }

    // Check if username already exists
    const existingUser = await query(
      'SELECT id FROM users WHERE username = $1',
      [username]
    )

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'این نام کاربری قبلاً استفاده شده است' })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10)

    // Insert new user
    const result = await query(
      `INSERT INTO users (name, username, role, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, username, role, created_at`,
      [name, username, role, passwordHash]
    )

    const newUser = result.rows[0]

    res.status(201).json({
      id: newUser.id,
      name: newUser.name,
      username: newUser.username,
      role: newUser.role,
      createdAt: newUser.created_at
    })
  } catch (err: any) {
    console.error('Create user error:', err)
    
    if (err.code === '23505') { // Unique violation
      return res.status(400).json({ error: 'این نام کاربری قبلاً استفاده شده است' })
    }
    
    res.status(500).json({ error: 'خطا در ایجاد کاربر جدید' })
  }
})

// GET /users - Get all users (superuser only)
router.get('/', isSuperUser, async (_req, res) => {
  try {
    const result = await query(
      'SELECT id, name, username, role, created_at FROM users ORDER BY created_at DESC'
    )

    res.json(result.rows.map(row => ({
      id: row.id,
      name: row.name,
      username: row.username,
      role: row.role,
      createdAt: row.created_at
    })))
  } catch (err) {
    console.error('Get users error:', err)
    res.status(500).json({ error: 'خطا در دریافت لیست کاربران' })
  }
})

export default router

