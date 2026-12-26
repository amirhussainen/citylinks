import bcrypt from 'bcrypt'
import { query } from '../src/db'

async function seed() {
  try {
    console.log('Starting database seed...')

    // Hash passwords
    const superUserPassword = await bcrypt.hash(process.env.SEED_SUPERUSER_PASSWORD ?? (() => { throw new Error('SEED_SUPERUSER_PASSWORD is not set') })(), 10)
    const adminPassword = await bcrypt.hash(process.env.SEED_NORMALUSER_PASSWORD ?? (() => { throw new Error('SEED_NORMALUSER_PASSWORD is not set') })(), 10)

    // Insert superuser
    await query(
      `INSERT INTO users (name, username, role, password_hash) 
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role`,
      ['سوپر یوزر', 'superuser', 'superuser', superUserPassword]
    )
    console.log('✓ Superuser created')

    // Insert normal user (previously admin)
    await query(
      `INSERT INTO users (name, username, role, password_hash) 
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role`,
      ['کاربر عادی', 'normaluser', 'normaluser', adminPassword]
    )
    console.log('✓ Normal user created')

    // Insert locations
    const locations = [
      ['پارک شهر', 'خیابان ولیعصر، پارک شهر تهران', 'منطقه ۱۱', 35.6892, 51.3890],
      ['میدان تجریش', 'میدان تجریش، شمیران', 'منطقه ۱', 35.8044, 51.4345],
      ['پارک ملت', 'خیابان ولیعصر، پارک ملت', 'منطقه ۶', 35.7749, 51.4194],
      ['بازار تهران', 'بازار بزرگ تهران', 'منطقه ۱۲', 35.6719, 51.4243],
      ['پارک لاله', 'خیابان کارگر شمالی، پارک لاله', 'منطقه ۶', 35.7696, 51.4097]
    ]

    const locationIds: string[] = []
    for (const [name, address, district, lat, lng] of locations) {
      // Check if location already exists
      const existing = await query('SELECT id FROM locations WHERE name = $1', [name])
      
      if (existing.rows.length > 0) {
        // Location already exists, use existing ID
        locationIds.push(existing.rows[0].id)
      } else {
        // Location doesn't exist, insert it
        const result = await query(
          `INSERT INTO locations (name, address, district, lat, lng) 
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id`,
          [name, address, district, lat, lng]
        )
        if (result.rows.length > 0) {
          locationIds.push(result.rows[0].id)
        }
      }
    }
    console.log(`✓ ${locationIds.length} locations processed`)

    // Insert trash bins
    const now = new Date()
    const trashBins = [
      [locationIds[0], 'سطل زباله پارک شهر ۱', 35.6892, 51.3890, 'پارک شهر، نزدیک درب اصلی', 120, 85, 'full', 'general', new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000), false, false],
      [locationIds[0], 'سطل زباله پارک شهر ۲', 35.6895, 51.3895, 'پارک شهر، نزدیک آبنما', 120, 45, 'half', 'recyclable', new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), false, false],
      [locationIds[0], 'سطل زباله پارک شهر ۳', 35.6890, 51.3885, 'پارک شهر، نزدیک زمین بازی', 120, 110, 'overflow', 'general', new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000), new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), true, false],
      [locationIds[1], 'سطل زباله تجریش ۱', 35.8044, 51.4345, 'میدان تجریش، نزدیک مترو', 150, 20, 'empty', 'general', new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000), false, false],
      [locationIds[1], 'سطل زباله تجریش ۲', 35.8047, 51.4350, 'میدان تجریش، نزدیک بازار', 150, 75, 'half', 'organic', new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000), false, false],
      [locationIds[1], 'سطل زباله تجریش ۳', 35.8040, 51.4340, 'میدان تجریش، نزدیک مسجد', 150, 140, 'full', 'general', new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000), new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), false, false],
      [locationIds[2], 'سطل زباله پارک ملت ۱', 35.7749, 51.4194, 'پارک ملت، نزدیک درب ورودی', 100, 30, 'empty', 'recyclable', now, new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), false, false],
      [locationIds[2], 'سطل زباله پارک ملت ۲', 35.7752, 51.4199, 'پارک ملت، نزدیک کافه', 100, 80, 'half', 'general', new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000), new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000), false, false],
      [locationIds[2], 'سطل زباله پارک ملت ۳', 35.7746, 51.4189, 'پارک ملت، نزدیک زمین ورزشی', 100, 95, 'full', 'organic', new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000), new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), false, false],
      [locationIds[3], 'سطل زباله بازار ۱', 35.6719, 51.4243, 'بازار تهران، ورودی اصلی', 200, 180, 'full', 'general', new Date(now.getTime() - 9 * 24 * 60 * 60 * 1000), new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000), false, false],
      [locationIds[3], 'سطل زباله بازار ۲', 35.6722, 51.4248, 'بازار تهران، نزدیک مسجد امام', 200, 120, 'full', 'recyclable', new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), false, false],
      [locationIds[3], 'سطل زباله بازار ۳', 35.6716, 51.4238, 'بازار تهران، نزدیک ترمینال', 200, 60, 'half', 'general', new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), false, false],
      [locationIds[4], 'سطل زباله پارک لاله ۱', 35.7696, 51.4097, 'پارک لاله، نزدیک درب ورودی', 120, 25, 'empty', 'general', new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), false, false],
      [locationIds[4], 'سطل زباله پارک لاله ۲', 35.7699, 51.4102, 'پارک لاله، نزدیک رستوران', 120, 70, 'half', 'organic', new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), now, false, false],
      [locationIds[4], 'سطل زباله پارک لاله ۳', 35.7693, 51.4092, 'پارک لاله، نزدیک دریاچه', 120, 100, 'full', 'recyclable', new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), false, false]
    ]

    let createdCount = 0
    for (const [locId, name, lat, lng, address, capacity, currentLevel, status, type, lastEmptied, nextEmptyDate, maintenanceRequired] of trashBins) {
      // Check if trash bin already exists by name
      const existing = await query('SELECT id FROM trash_bins WHERE name = $1', [name])
      
      if (existing.rows.length === 0) {
        // Trash bin doesn't exist, insert it
        await query(
            `INSERT INTO trash_bins 
              (location_id, name, lat, lng, address, capacity, current_level, status, type, last_emptied, next_empty_date, maintenance_required, fire_alarm)
              VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
             [locId, name, lat, lng, address, capacity, currentLevel, status, type, lastEmptied, nextEmptyDate, maintenanceRequired, false]
        )
        createdCount++
      }
    }
    console.log(`✓ ${createdCount} new trash bins created (${trashBins.length - createdCount} already existed)`)

    console.log('✓ Database seed completed successfully!')
    process.exit(0)
  } catch (error) {
    console.error('✗ Seed failed:', error)
    process.exit(1)
  }
}

seed()


