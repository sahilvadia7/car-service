-- Customer-facing payment status for completed service orders

ALTER TABLE service_orders
  ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) DEFAULT 'unpaid',
  ADD COLUMN IF NOT EXISTS paid_at TIMESTAMP;
