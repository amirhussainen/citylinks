-- Migration: add fire_alarm column to trash_bins
-- Run with: psql "$DATABASE_URL" -f migrations/add_fire_alarm.sql

ALTER TABLE IF EXISTS trash_bins
ADD COLUMN IF NOT EXISTS fire_alarm BOOLEAN NOT NULL DEFAULT false;
