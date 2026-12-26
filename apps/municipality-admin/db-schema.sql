-- Database schema for bin_db
-- Run this file with:
--   psql -h 127.0.0.1 -p 5432 -U postgres -d bin_db -f db-schema.sql

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  username VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('superuser','normaluser','operator')),
  avatar_url TEXT,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Locations table
CREATE TABLE IF NOT EXISTS locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  district VARCHAR(100) NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Trash bins table
CREATE TABLE IF NOT EXISTS trash_bins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  address TEXT NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  current_level INTEGER NOT NULL DEFAULT 0 CHECK (current_level >= 0),
  status VARCHAR(20) NOT NULL DEFAULT 'empty'
    CHECK (status IN ('empty','half','full','overflow')),
  type VARCHAR(20) NOT NULL DEFAULT 'general'
    CHECK (type IN ('general','recyclable','organic','hazardous')),
  last_emptied TIMESTAMP,
  next_empty_date TIMESTAMP NOT NULL,
  maintenance_required BOOLEAN NOT NULL DEFAULT FALSE,
  fire_alarm BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trash_bins_location_id ON trash_bins(location_id);
CREATE INDEX IF NOT EXISTS idx_trash_bins_status ON trash_bins(status);
CREATE INDEX IF NOT EXISTS idx_trash_bins_type ON trash_bins(type);

-- Emptying logs table
CREATE TABLE IF NOT EXISTS emptying_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trash_bin_id UUID NOT NULL REFERENCES trash_bins(id) ON DELETE CASCADE,
  operator_id UUID REFERENCES users(id),
  emptied_at TIMESTAMP NOT NULL DEFAULT NOW(),
  level_before INTEGER,
  level_after INTEGER
);

-- Maintenance requests table
CREATE TABLE IF NOT EXISTS maintenance_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trash_bin_id UUID NOT NULL REFERENCES trash_bins(id) ON DELETE CASCADE,
  reported_by UUID REFERENCES users(id),
  description TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'open'
    CHECK (status IN ('open','in_progress','done')),
  created_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP
);

-- User settings table
CREATE TABLE IF NOT EXISTS user_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  theme VARCHAR(10) NOT NULL DEFAULT 'light',
  language VARCHAR(10) NOT NULL DEFAULT 'fa',
  notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (user_id)
);

-- Simple updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'set_users_updated_at'
  ) THEN
    CREATE TRIGGER set_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'set_locations_updated_at'
  ) THEN
    CREATE TRIGGER set_locations_updated_at
    BEFORE UPDATE ON locations
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'set_trash_bins_updated_at'
  ) THEN
    CREATE TRIGGER set_trash_bins_updated_at
    BEFORE UPDATE ON trash_bins
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;
END;
$$;

-- Seed can be done from application code using proper UTF-8 connection settings.


