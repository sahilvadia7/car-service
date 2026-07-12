-- Add guest booking support: allow bookings without a registered user account
ALTER TABLE bookings
  ALTER COLUMN customer_id DROP NOT NULL,
  ALTER COLUMN vehicle_id DROP NOT NULL;

-- Add guest fields directly to bookings
ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS guest_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS guest_email VARCHAR(255),
  ADD COLUMN IF NOT EXISTS guest_phone VARCHAR(50),
  ADD COLUMN IF NOT EXISTS guest_make VARCHAR(100),
  ADD COLUMN IF NOT EXISTS guest_model VARCHAR(100),
  ADD COLUMN IF NOT EXISTS guest_year INT,
  ADD COLUMN IF NOT EXISTS guest_license_plate VARCHAR(50),
  ADD COLUMN IF NOT EXISTS preferred_date_text TEXT,
  ADD COLUMN IF NOT EXISTS preferred_time_text TEXT;
