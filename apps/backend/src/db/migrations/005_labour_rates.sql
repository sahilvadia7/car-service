-- Admin-configurable labour cost tiers, applied to service order bills

CREATE TABLE IF NOT EXISTS labour_rate_tiers (
  id SERIAL PRIMARY KEY,
  label VARCHAR(100) NOT NULL,
  rate DECIMAL(10, 2) NOT NULL,
  is_default BOOLEAN DEFAULT false,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE service_orders
  ADD COLUMN IF NOT EXISTS labour_charge DECIMAL(10, 2);

INSERT INTO labour_rate_tiers (label, rate, is_default, sort_order)
SELECT '1 Hour', 300, true, 1
WHERE NOT EXISTS (SELECT 1 FROM labour_rate_tiers WHERE label = '1 Hour');

INSERT INTO labour_rate_tiers (label, rate, is_default, sort_order)
SELECT '2 Hours', 550, false, 2
WHERE NOT EXISTS (SELECT 1 FROM labour_rate_tiers WHERE label = '2 Hours');

INSERT INTO labour_rate_tiers (label, rate, is_default, sort_order)
SELECT 'Half Day', 1200, false, 3
WHERE NOT EXISTS (SELECT 1 FROM labour_rate_tiers WHERE label = 'Half Day');

INSERT INTO labour_rate_tiers (label, rate, is_default, sort_order)
SELECT 'Full Day', 2200, false, 4
WHERE NOT EXISTS (SELECT 1 FROM labour_rate_tiers WHERE label = 'Full Day');
