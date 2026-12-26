import bcrypt from 'bcrypt'
import { query } from '../src/db'

async function run() {
  try {
    console.log('Scanning users for non-bcrypt password_hash...')
    const res = await query('SELECT id, username, password_hash FROM users')
    const users = res.rows

    let updated = 0
    for (const u of users) {
      const ph = u.password_hash as string | null
      if (!ph) continue

      // If already a bcrypt hash (starts with $2), skip
      if (ph.startsWith('$2')) continue

      // Remove common noop prefix if present
      let plain = ph
      if (plain.startsWith('{noop}')) plain = plain.substring('{noop}'.length)

      // If still empty, skip
      if (!plain || plain.trim().length === 0) continue

      const hashed = await bcrypt.hash(plain, 10)
      await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [hashed, u.id])
      console.log(`Updated password for user ${u.username || u.id}`)
      updated++
    }

    console.log(`Done. Updated ${updated} users.`)
    process.exit(0)
  } catch (err) {
    console.error('Error hashing plain passwords:', err)
    process.exit(1)
  }
}

run()
