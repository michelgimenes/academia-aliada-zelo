-- This migration removes the unused User and Post models from the Prisma schema.
-- These models were template leftovers and were never actually created in the database
-- (the initial migration 20261204000000_init only created the Certificado table).
-- This migration is a no-op at the database level but keeps the migration history clean.

-- No database operations needed - User and Post tables don't exist