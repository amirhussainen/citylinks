import { Router } from 'express'
import { query } from '../db'

const router = Router()

// GET /trash-bins
router.get('/', async (_req, res) => {
  try {
    const result = await query(
      `SELECT 
          id, name, location_id, lat, lng, address, capacity, current_level,
          status, type, last_emptied, next_empty_date, maintenance_required, fire_alarm
        FROM trash_bins
        ORDER BY created_at DESC`
    )

    const rows = result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      location: {
        lat: Number(row.lat),
        lng: Number(row.lng),
        address: row.address
      },
      capacity: row.capacity,
      currentLevel: row.current_level,
      status: row.status,
      lastEmptied: row.last_emptied,
      nextEmptyDate: row.next_empty_date,
      type: row.type,
      maintenanceRequired: row.maintenance_required,
      fireAlarm: row.fire_alarm
    }))

    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'خطا در دریافت سطل‌ها' })
  }
})

// POST /trash-bins
router.post('/', async (req, res) => {
  const bin = req.body as {
    name: string
    locationId: string | null
    lat: number
    lng: number
    address: string
    capacity: number
    type: string
  }

  try {
    const now = new Date()
    const nextEmpty = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)

    const result = await query(
      `INSERT INTO trash_bins 
        (name, location_id, lat, lng, address, capacity, current_level, status, type, last_emptied, next_empty_date, maintenance_required, fire_alarm)
       VALUES ($1,$2,$3,$4,$5,$6,0,'empty',$7,$8,$9,false,$10)
       RETURNING 
        id, name, location_id, lat, lng, address, capacity, current_level,
        status, type, last_emptied, next_empty_date, maintenance_required, fire_alarm`,
      [
        bin.name,
        bin.locationId,
        bin.lat,
        bin.lng,
        bin.address,
        bin.capacity,
        bin.type,
        now,
        nextEmpty,
        false
      ]
    )

    const row = result.rows[0]
    res.status(201).json({
      id: row.id,
      name: row.name,
      location: {
        lat: Number(row.lat),
        lng: Number(row.lng),
        address: row.address
      },
      capacity: row.capacity,
      currentLevel: row.current_level,
      status: row.status,
      lastEmptied: row.last_emptied,
      nextEmptyDate: row.next_empty_date,
      type: row.type,
      maintenanceRequired: row.maintenance_required,
      fireAlarm: row.fire_alarm
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'خطا در ایجاد سطل جدید' })
  }
})

// DELETE /trash-bins/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params
  const { reason } = req.body as { reason?: string }

  try {
    // TODO: در صورت نیاز reason را در جدول جدا ذخیره کنید
    await query('DELETE FROM trash_bins WHERE id = $1', [id])
    res.json({ ok: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'خطا در حذف سطل' })
  }
})

// PATCH /trash-bins/:id  -- allow updating fire_alarm (and other fields if provided)
router.patch('/:id', async (req, res) => {
  const { id } = req.params
  const body = req.body as any

  try {
    const fields: string[] = []
    const values: any[] = []
    let idx = 1

    if (typeof body.fireAlarm !== 'undefined') {
      fields.push(`fire_alarm = $${idx++}`)
      values.push(body.fireAlarm)
    } else if (typeof body.fire_alarm !== 'undefined') {
      fields.push(`fire_alarm = $${idx++}`)
      values.push(body.fire_alarm)
    }

    // add other updatable fields here if needed
    if (fields.length === 0) {
      return res.status(400).json({ error: 'هیچ فیلدی برای بروزرسانی ارسال نشده' })
    }

    values.push(id)
    const q = `UPDATE trash_bins SET ${fields.join(', ')} WHERE id = $${idx} RETURNING id, name, location_id, lat, lng, address, capacity, current_level, status, type, last_emptied, next_empty_date, maintenance_required, fire_alarm`
    const result = await query(q, values)
    if (result.rows.length === 0) return res.status(404).json({ error: 'سطل یافت نشد' })

    const row = result.rows[0]
    res.json({
      id: row.id,
      name: row.name,
      location: { lat: Number(row.lat), lng: Number(row.lng), address: row.address },
      capacity: row.capacity,
      currentLevel: row.current_level,
      status: row.status,
      lastEmptied: row.last_emptied,
      nextEmptyDate: row.next_empty_date,
      type: row.type,
      maintenanceRequired: row.maintenance_required,
      fireAlarm: row.fire_alarm
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'خطا در بروز رسانی سطل' })
  }
})

// GET /trash-bins/fire-alert  (also available under /trash/fire-alert via app mounting)
router.get('/fire-alert', async (_req, res) => {
  try {
    const result = await query(`SELECT id, name, location_id, lat, lng, address, fire_alarm FROM trash_bins WHERE fire_alarm = true ORDER BY updated_at DESC`)
    const rows = result.rows.map((row: any) => ({
      id: row.id,
      name: row.name,
      location: { lat: Number(row.lat), lng: Number(row.lng), address: row.address },
      fireAlarm: row.fire_alarm
    }))
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'خطا در دریافت هشدارهای آتش' })
  }
})

export default router





