import { Router } from 'express'
import { query } from '../db'

const router = Router()

// GET /locations
router.get('/', async (_req, res) => {
  try {
    const result = await query(
      'SELECT id, name, address, district, lat, lng FROM locations ORDER BY name'
    )
    
    // Get trash bins for each location
    const rows = await Promise.all(result.rows.map(async (row) => {
      const binsResult = await query(
        'SELECT id FROM trash_bins WHERE location_id = $1',
        [row.id]
      )
      return {
        id: row.id,
        name: row.name,
        address: row.address,
        district: row.district,
        coordinates: {
          lat: Number(row.lat),
          lng: Number(row.lng)
        },
        trashBins: binsResult.rows.map(b => b.id)
      }
    }))
    
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'خطا در دریافت مکان‌ها' })
  }
})

export default router



