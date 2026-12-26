import { Pool } from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
})

// Handle connection errors
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err)
  process.exit(-1)
})

export const query = async (text: string, params?: any[]) => {
  try {
    return await pool.query(text, params)
  } catch (err: any) {
    console.error('Database query error:', {
      query: text,
      params,
      error: err?.message,
      code: err?.code
    })
    
    // Provide more helpful error messages
    if (err?.code === 'ECONNREFUSED' || err?.code === 'ENOTFOUND') {
      const dbError = new Error('اتصال به دیتابیس برقرار نشد. لطفاً مطمئن شوید PostgreSQL در حال اجراست.')
      ;(dbError as any).code = 'DB_CONNECTION_ERROR'
      throw dbError
    }
    
    throw err
  }
}



