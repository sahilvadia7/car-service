-- Professional Grade Features Migration

-- 1. Enhancing Staff Profiles for Load Balancing
ALTER TABLE staff_profiles 
  ADD COLUMN IF NOT EXISTS last_job_completed_at TIMESTAMP,
  ADD COLUMN IF NOT EXISTS jobs_completed_today INT DEFAULT 0;

-- 2. Enhancing Service Orders for Intake & Accountability
ALTER TABLE service_orders
  ADD COLUMN IF NOT EXISTS fuel_level VARCHAR(50), -- e.g. "Empty", "1/4", "1/2", "3/4", "Full"
  ADD COLUMN IF NOT EXISTS needs_reassignment BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS price_variance_reason TEXT;

-- 3. Job Handover Logs
CREATE TABLE IF NOT EXISTS job_handover_logs (
  id SERIAL PRIMARY KEY,
  order_id INT REFERENCES service_orders(id) ON DELETE CASCADE,
  from_tech_id INT REFERENCES users(id),
  to_tech_id INT REFERENCES users(id),
  reason TEXT,
  transferred_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Invoices & Billing (Versioned)
CREATE TABLE IF NOT EXISTS invoices (
  id SERIAL PRIMARY KEY,
  order_id INT REFERENCES service_orders(id) ON DELETE CASCADE,
  invoice_number VARCHAR(100) UNIQUE NOT NULL,
  sub_total DECIMAL(12, 2) NOT NULL,
  cgst DECIMAL(12, 2) DEFAULT 0,
  sgst DECIMAL(12, 2) DEFAULT 0,
  igst DECIMAL(12, 2) DEFAULT 0,
  total_amount DECIMAL(12, 2) NOT NULL,
  amount_paid DECIMAL(12, 2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'sent', 'partially_paid', 'paid', 'void'
  version_suffix INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Part Approval Workflow
ALTER TABLE order_parts
  ADD COLUMN IF NOT EXISTS approval_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  ADD COLUMN IF NOT EXISTS approved_by INT REFERENCES users(id);

-- 6. Odometer Constraint (Soft constraint via triggers/logic is better, but logging helps)
-- We will handle odometer lower-than-previous logic in Service Layer.
