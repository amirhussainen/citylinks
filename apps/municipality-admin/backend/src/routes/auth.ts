import { Router } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { query } from '../db'
import { authenticate, requireAdmin, requireSuperUser, AuthRequest } from '../middleware/auth'

const router = Router()

// POST /auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body as { username: string; password: string }

  try {
    // Check if username column exists, otherwise use email for backward compatibility
    let userResult
    try {
      // Try with username column first
      userResult = await query(
        'SELECT id, name, username, role, password_hash FROM users WHERE username = $1',
        [username]
      )
    } catch (err: any) {
      // If username column doesn't exist, try with email
      if (err.code === '42703' || err.message?.includes('column') || err.message?.includes('username')) {
        console.log('Username column not found, trying with email for backward compatibility')
        userResult = await query(
          'SELECT id, name, email as username, role, password_hash FROM users WHERE email = $1',
          [username]
        )
      } else {
        throw err
      }
    }

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'نام کاربری یا رمز عبور اشتباه است' })
    }

    const user = userResult.rows[0]

    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) {
      return res.status(401).json({ error: 'نام کاربری یا رمز عبور اشتباه است' })
    }

    const token = jwt.sign(
      { sub: user.id, role: user.role },
      (process.env.JWT_SECRET ?? (() => { throw new Error('JWT_SECRET environment variable is not set') })()),
      { expiresIn: '7d' }
    )

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        username: user.username || user.email || username,
        role: user.role
      }
    })
  } catch (err: any) {
    console.error('Login error:', err)
    console.error('Error details:', {
      message: err?.message,
      code: err?.code,
      stack: err?.stack
    })
    
    // Check if it's a database connection error
    if (err?.code === 'DB_CONNECTION_ERROR' || err?.code === 'ECONNREFUSED') {
      return res.status(503).json({ 
        error: 'اتصال به دیتابیس برقرار نشد. لطفاً مطمئن شوید PostgreSQL در حال اجراست.',
        code: 'DB_CONNECTION_ERROR'
      })
    }
    
    res.status(500).json({ 
      error: 'خطای سرور در ورود',
      details: process.env.NODE_ENV === 'development' ? err?.message : undefined
    })
  }
})

// POST /auth/verify-superuser
router.post('/verify-superuser', async (req, res) => {
  const { password } = req.body as { password: string }

  try {
    const userResult = await query(
      'SELECT id, password_hash FROM users WHERE role = $1 LIMIT 1',
      ['superuser']
    )

    if (userResult.rows.length === 0) {
      return res.status(403).json({ ok: false, error: 'سوپر یوزر تعریف نشده است' })
    }

    const user = userResult.rows[0]
    const valid = await bcrypt.compare(password, user.password_hash)

    if (!valid) {
      return res.status(401).json({ ok: false, error: 'رمز سوپر یوزر نادرست است' })
    }

    res.json({ ok: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ ok: false, error: 'خطای سرور در اعتبارسنجی سوپر یوزر' })
  }
})

// POST /auth/create-user (only for superuser)
router.post('/create-user', authenticate, requireSuperUser, async (req: AuthRequest, res) => {
  const { name, username, password, role } = req.body as {
    name: string
    username: string
    password: string
    role: 'superuser' | 'normaluser' | 'operator'
  }

  try {
    // Validate input
    if (!name || !username || !password || !role) {
      return res.status(400).json({ error: 'همه فیلدها الزامی هستند' })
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
      return res.status(409).json({ error: 'این نام کاربری قبلاً استفاده شده است' })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10)

    // Create user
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
    res.status(500).json({ error: 'خطا در ایجاد کاربر' })
  }
})

// GET /auth/users (only for superuser) - لیست کاربران
router.get('/users', authenticate, requireSuperUser, async (req: AuthRequest, res) => {
  try {
    const result = await query(
      `SELECT id, name, username, role, created_at, updated_at
       FROM users
       ORDER BY created_at DESC`
    )

    const users = result.rows.map(row => ({
      id: row.id,
      name: row.name,
      username: row.username,
      role: row.role,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }))

    res.json(users)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'خطا در دریافت لیست کاربران' })
  }
})

// PUT /auth/users/:id (only for superuser) - ویرایش کاربر و تغییر نقش
router.put('/users/:id', authenticate, requireSuperUser, async (req: AuthRequest, res) => {
  const { id } = req.params
  const { name, username, role, password } = req.body as {
    name?: string
    username?: string
    role?: string | 'superuser' | 'normaluser' | 'operator'
    password?: string
  }

  console.log('Update user request:', { id, body: req.body })
  console.log('Role value:', role, 'Type:', typeof role, 'Is undefined:', role === undefined, 'Is null:', role === null, 'Is empty:', role === '')

  try {
    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(id)) {
      return res.status(400).json({ error: 'شناسه کاربر نامعتبر است' })
    }

    // Check if user exists
    const existingUser = await query('SELECT id, username, role FROM users WHERE id = $1', [id])
    if (existingUser.rows.length === 0) {
      return res.status(404).json({ error: 'کاربر یافت نشد' })
    }

    const currentUser = existingUser.rows[0]
    const currentUsername = currentUser.username
    const validRoles = ['superuser', 'normaluser', 'operator']
    const rawCurrentRole = String(currentUser.role ?? '').trim()
    const normalizedCurrentRole = rawCurrentRole.toLowerCase()
    
    // If current role is invalid OR needs normalization (e.g., uppercase or trailing spaces), fix it before proceeding
    if (!validRoles.includes(normalizedCurrentRole) || rawCurrentRole !== normalizedCurrentRole) {
      const fixedRole = validRoles.includes(normalizedCurrentRole) ? normalizedCurrentRole : 'user'
      console.warn('Current user role needs fixing:', {
        rawRole: currentUser.role,
        normalizedCurrentRole,
        chosenFix: fixedRole
      })
      await query('UPDATE users SET role = $1 WHERE id = $2', [fixedRole, id])
      currentUser.role = fixedRole
    }

    // Prevent superuser from editing itself (check by role)
    if (currentUser.role === 'superuser') {
      return res.status(403).json({ error: 'امکان ویرایش سوپر یوزر وجود ندارد' })
    }

    // Validate name if provided
    if (name !== undefined) {
      const trimmedName = name?.trim()
      if (!trimmedName || trimmedName.length === 0) {
        return res.status(400).json({ error: 'نام کاربر الزامی است' })
      }
      if (trimmedName.length < 2) {
        return res.status(400).json({ error: 'نام کاربر باید حداقل 2 کاراکتر باشد' })
      }
      if (trimmedName.length > 255) {
        return res.status(400).json({ error: 'نام کاربر نمی‌تواند بیشتر از 255 کاراکتر باشد' })
      }
    }

    // Validate username if provided
    if (username !== undefined) {
      const trimmedUsername = username?.trim()
      if (!trimmedUsername || trimmedUsername.length === 0) {
        return res.status(400).json({ error: 'نام کاربری الزامی است' })
      }
      
      if (trimmedUsername.length < 3) {
        return res.status(400).json({ error: 'نام کاربری باید حداقل 3 کاراکتر باشد' })
      }
      
      if (trimmedUsername.length > 50) {
        return res.status(400).json({ error: 'نام کاربری نمی‌تواند بیشتر از 50 کاراکتر باشد' })
      }

      // Check if username is already taken by another user (only if username is being changed)
      const currentUsername = existingUser.rows[0].username
      if (currentUsername !== trimmedUsername) {
        // Username is being changed, check if new username is available
        const usernameCheck = await query(
          'SELECT id FROM users WHERE username = $1 AND id != $2',
          [trimmedUsername, id]
        )
        if (usernameCheck.rows.length > 0) {
          return res.status(409).json({ error: 'این نام کاربری قبلاً استفاده شده است' })
        }
      }
    }

    // Validate and normalize role if provided
    let normalizedRole: 'superuser' | 'normaluser' | 'operator' | undefined = undefined
    if (role !== undefined && role !== null && role !== '') {
      // Normalize role to lowercase and trim
      const roleStr = String(role).toLowerCase().trim()
      console.log('Role validation - Original:', role, 'Normalized:', roleStr, 'Type:', typeof role)
      
      // Check if role is empty after trimming
      if (roleStr === '') {
        console.log('Role is empty string, will not update role field')
      } else if (!['superuser', 'normaluser', 'operator'].includes(roleStr)) {
        console.error('Invalid role received:', role, 'Type:', typeof role, 'Normalized:', roleStr)
        return res.status(400).json({ 
          error: `نقش نامعتبر است. نقش باید یکی از superuser، normaluser یا operator باشد. نقش ارسالی: ${role}` 
        })
      } else {
        normalizedRole = roleStr as 'superuser' | 'normaluser' | 'operator'
        console.log('Role validated successfully:', normalizedRole)
      }
    } else {
      console.log('Role is undefined, null, or empty, will not update role field. Role value:', role)
    }

    // Validate password if provided
    if (password !== undefined && password.length > 0) {
      if (password.length < 6) {
        return res.status(400).json({ error: 'رمز عبور باید حداقل 6 کاراکتر باشد' })
      }
      if (password.length > 100) {
        return res.status(400).json({ error: 'رمز عبور نمی‌تواند بیشتر از 100 کاراکتر باشد' })
      }
    }

    // Build update query dynamically
    const updates: string[] = []
    const values: any[] = []
    let paramIndex = 1

    if (name !== undefined) {
      const trimmedName = name.trim()
      if (trimmedName && trimmedName.length > 0) {
        updates.push(`name = $${paramIndex}`)
        values.push(trimmedName)
        paramIndex++
      }
    }

    if (username !== undefined) {
      const trimmedUsername = username.trim()
      if (trimmedUsername && trimmedUsername.length > 0) {
        updates.push(`username = $${paramIndex}`)
        values.push(trimmedUsername)
        paramIndex++
      }
    }

    if (normalizedRole !== undefined) {
      // Final validation: ensure role is exactly one of the valid values
      const finalRole = String(normalizedRole).toLowerCase().trim()
      if (finalRole !== 'superuser' && finalRole !== 'normaluser' && finalRole !== 'operator') {
        console.error('CRITICAL: Invalid role before adding to query:', normalizedRole, 'Final:', finalRole)
        return res.status(400).json({ 
          error: `نقش نامعتبر است. نقش باید یکی از superuser، normaluser یا operator باشد. نقش ارسالی: ${normalizedRole}` 
        })
      }
      updates.push(`role = $${paramIndex}`)
      values.push(finalRole) // Use the validated finalRole
      console.log('Adding role to update:', finalRole, 'at param index', paramIndex)
      paramIndex++
    }

    if (password !== undefined && password.length > 0) {
      const passwordHash = await bcrypt.hash(password, 10)
      updates.push(`password_hash = $${paramIndex}`)
      values.push(passwordHash)
      paramIndex++
    }

    if (updates.length === 0) {
      console.log('No updates to perform')
      return res.status(400).json({ error: 'هیچ فیلدی برای به‌روزرسانی ارسال نشده است' })
    }

    // Add id as the last parameter
    values.push(id)
    const whereParamIndex = paramIndex

    const updateQuery = `
      UPDATE users 
      SET ${updates.join(', ')}, updated_at = NOW()
      WHERE id = $${whereParamIndex}
      RETURNING id, name, username, role, created_at, updated_at
    `

    console.log('Update query:', updateQuery)
    console.log('Update values:', values)
    console.log('Updates array:', updates)
    console.log('Where param index:', whereParamIndex)
    console.log('Total params:', values.length)
    console.log('Expected param count in query:', (updateQuery.match(/\$\d+/g) || []).length)
    console.log('Role in updates:', normalizedRole)
    console.log('Role in values:', values.find((v, i) => updates[i]?.includes('role')))

    // Final validation: check all values before query execution
    console.log('Final values before query:', values)
    console.log('Final updates:', updates)
    
    // Double check role value if it's being updated
    if (normalizedRole !== undefined) {
      const roleUpdateIndex = updates.findIndex(u => u.includes('role'))
      if (roleUpdateIndex !== -1 && roleUpdateIndex < values.length - 1) { // -1 because id is at the end
        const roleValueInArray = values[roleUpdateIndex]
        const finalRoleCheck = String(roleValueInArray).toLowerCase().trim()
        console.log('Final role check in values array:', {
          index: roleUpdateIndex,
          value: roleValueInArray,
          normalized: finalRoleCheck,
          isValid: finalRoleCheck === 'superuser' || finalRoleCheck === 'normaluser' || finalRoleCheck === 'operator'
        })
        
        if (finalRoleCheck !== 'superuser' && finalRoleCheck !== 'normaluser' && finalRoleCheck !== 'operator') {
          console.error('CRITICAL: Invalid role in values array:', roleValueInArray, 'Normalized:', finalRoleCheck)
          return res.status(400).json({ 
            error: `نقش نامعتبر است. نقش باید یکی از superuser، normaluser یا operator باشد.` 
          })
        }
      }
    }

    const result = await query(updateQuery, values)
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'کاربر یافت نشد یا به‌روزرسانی انجام نشد' })
    }

    const updatedUser = result.rows[0]

    res.json({
      id: updatedUser.id,
      name: updatedUser.name,
      username: updatedUser.username,
      role: updatedUser.role,
      createdAt: updatedUser.created_at,
      updatedAt: updatedUser.updated_at
    })
  } catch (err: any) {
    console.error('Update user error:', err)
    console.error('Error details:', {
      message: err?.message,
      code: err?.code,
      detail: err?.detail,
      constraint: err?.constraint,
      table: err?.table,
      column: err?.column,
      stack: err?.stack
    })
    
    // Provide more specific error messages
    let errorMessage = 'خطا در به‌روزرسانی کاربر'
    if (err?.code === '23505') { // Unique violation
      errorMessage = 'این نام کاربری قبلاً استفاده شده است'
    } else if (err?.code === '23503') { // Foreign key violation
      errorMessage = 'خطا در ارتباط با داده‌های مرتبط'
    } else if (err?.code === '42P01') { // Table doesn't exist
      errorMessage = 'جداول دیتابیس یافت نشد'
    } else if (err?.code === '42703') { // Column doesn't exist
      errorMessage = 'ستون مورد نظر در دیتابیس یافت نشد'
    } else if (err?.constraint === 'users_role_check') {
      // Specific error for role constraint violation
      const roleValue = role || req.body?.role || 'undefined'
      const normalizedRoleValue = roleValue !== 'undefined' ? String(roleValue).toLowerCase().trim() : 'undefined'
      console.error('Role constraint violation!', {
        roleInRequest: roleValue,
        normalizedRole: normalizedRoleValue,
        updateData: req.body
      })
      errorMessage = `نقش نامعتبر است. نقش باید یکی از superuser، normaluser یا operator باشد. نقش ارسالی: ${roleValue}`
    } else if (err?.message) {
      errorMessage = err.message
    }
    
    const statusCode = err?.code === '23505' || err?.code === '23503' || err?.constraint === 'users_role_check' ? 400 : 500
    
    const roleValue = role || req.body?.role || 'undefined'
    const normalizedRoleValue = roleValue !== 'undefined' ? String(roleValue).toLowerCase().trim() : 'undefined'
    
    res.status(statusCode).json({ 
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? {
        message: err?.message,
        code: err?.code,
        detail: err?.detail,
        constraint: err?.constraint,
        roleInRequest: roleValue,
        normalizedRole: normalizedRoleValue
      } : undefined
    })
  }
})

// DELETE /auth/users/:id (only for superuser) - حذف کاربر
router.delete('/users/:id', authenticate, requireSuperUser, async (req: AuthRequest, res) => {
  const { id } = req.params

  try {
    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(id)) {
      return res.status(400).json({ error: 'شناسه کاربر نامعتبر است' })
    }

    // Check if user exists
    const existingUser = await query('SELECT id, username FROM users WHERE id = $1', [id])
    if (existingUser.rows.length === 0) {
      return res.status(404).json({ error: 'کاربر یافت نشد' })
    }

    const username = existingUser.rows[0].username

    // Prevent deleting superuser (check by role)
    const userRole = existingUser.rows[0].role
    if (userRole === 'superuser') {
      return res.status(403).json({ error: 'امکان حذف سوپر یوزر وجود ندارد' })
    }

    // Prevent deleting yourself
    if (id === req.user?.id) {
      return res.status(403).json({ error: 'امکان حذف خودتان وجود ندارد' })
    }

    // Delete user
    const result = await query('DELETE FROM users WHERE id = $1 RETURNING id, name, username', [id])
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'کاربر یافت نشد یا حذف انجام نشد' })
    }

    res.json({
      message: 'کاربر با موفقیت حذف شد',
      deletedUser: {
        id: result.rows[0].id,
        name: result.rows[0].name,
        username: result.rows[0].username
      }
    })
  } catch (err: any) {
    console.error('Delete user error:', err)
    console.error('Error details:', {
      message: err?.message,
      code: err?.code,
      detail: err?.detail,
      stack: err?.stack
    })
    
    res.status(500).json({ 
      error: 'خطا در حذف کاربر',
      details: process.env.NODE_ENV === 'development' ? err?.message : undefined
    })
  }
})

export default router



