import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { query } from '../db'

export interface AuthRequest extends Request {
  user?: {
    id: string
    role: string
    username?: string
  }
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'توکن احراز هویت ارسال نشده است' })
    }

    const token = authHeader.substring(7) // Remove 'Bearer ' prefix
    const secret = (process.env.JWT_SECRET ?? (() => { throw new Error('JWT_SECRET environment variable is not set') })())
    
    try {
      const decoded = jwt.verify(token, secret) as { sub: string; role: string }
      req.user = {
        id: decoded.sub,
        role: decoded.role
      }
      next()
    } catch (err) {
      return res.status(401).json({ error: 'توکن نامعتبر است' })
    }
  } catch (err) {
    return res.status(401).json({ error: 'خطا در احراز هویت' })
  }
}

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'نیاز به احراز هویت' })
  }

  // Admin access is now for superuser role
  if (req.user.role !== 'superuser') {
    return res.status(403).json({ error: 'دسترسی محدود به مدیران' })
  }

  next()
}

export const requireSuperUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'نیاز به احراز هویت' })
  }

  // Superuser is now identified by role = 'superuser'
  if (req.user.role !== 'superuser') {
    return res.status(403).json({ error: 'دسترسی محدود به سوپر یوزر' })
  }

  try {
    // Get user username from database for logging/context
    const userResult = await query(
      'SELECT username FROM users WHERE id = $1',
      [req.user.id]
    )

    if (userResult.rows.length > 0) {
      req.user.username = userResult.rows[0].username
    }

    next()
  } catch (err) {
    console.error('Superuser check error:', err)
    return res.status(500).json({ error: 'خطا در بررسی دسترسی' })
  }
}

