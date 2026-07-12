CREATE TYPE bay_status AS ENUM ('free', 'occupied', 'maintenance');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'cancelled', 'rescheduled', 'checked_in', 'completed');
CREATE TYPE booking_source AS ENUM ('web', 'app', 'walk_in');
CREATE TYPE order_status AS ENUM ('pending', 'in_progress', 'inspection', 'awaiting_parts', 'quality_check', 'ready', 'completed', 'cancelled');
CREATE TYPE price_modifier_type AS ENUM ('flat', 'percent');
CREATE TYPE rule_type AS ENUM ('vehicle_age', 'vehicle_type', 'seasonal', 'loyalty_tier', 'promotional');

CREATE TABLE bays (
    id SERIAL PRIMARY KEY,
    location_id INT REFERENCES workshop_locations(id) ON DELETE CASCADE,
    bay_number VARCHAR(50) NOT NULL,
    status bay_status DEFAULT 'free'
);

CREATE TABLE vehicles (
    id SERIAL PRIMARY KEY,
    customer_id INT REFERENCES users(id) ON DELETE CASCADE,
    make VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    year INT NOT NULL,
    variant VARCHAR(100),
    fuel_type VARCHAR(50),
    transmission VARCHAR(50),
    color VARCHAR(50),
    license_plate VARCHAR(50) UNIQUE NOT NULL,
    vin VARCHAR(100) UNIQUE,
    current_odometer INT,
    last_service_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vehicle_documents (
    id SERIAL PRIMARY KEY,
    vehicle_id INT REFERENCES vehicles(id) ON DELETE CASCADE,
    doc_type VARCHAR(100) NOT NULL,
    file_url TEXT NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE service_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    icon VARCHAR(255),
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE services (
    id SERIAL PRIMARY KEY,
    category_id INT REFERENCES service_categories(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    estimated_duration_mins INT,
    base_price DECIMAL(10, 2) NOT NULL,
    applies_to_fuel_types JSONB,
    applies_to_vehicle_types JSONB,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE service_price_rules (
    id SERIAL PRIMARY KEY,
    service_id INT REFERENCES services(id) ON DELETE CASCADE,
    rule_type rule_type NOT NULL,
    condition_json JSONB NOT NULL,
    price_modifier_type price_modifier_type NOT NULL,
    modifier_value DECIMAL(10, 2) NOT NULL,
    valid_from TIMESTAMP,
    valid_until TIMESTAMP,
    priority INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    customer_id INT REFERENCES users(id) ON DELETE CASCADE,
    vehicle_id INT REFERENCES vehicles(id) ON DELETE CASCADE,
    location_id INT REFERENCES workshop_locations(id) ON DELETE CASCADE,
    preferred_date DATE NOT NULL,
    preferred_time_slot TIME NOT NULL,
    status booking_status DEFAULT 'pending',
    notes TEXT,
    source booking_source DEFAULT 'web',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE service_orders (
    id SERIAL PRIMARY KEY,
    booking_id INT REFERENCES bookings(id) ON DELETE SET NULL,
    bay_id INT REFERENCES bays(id) ON DELETE SET NULL,
    assigned_technician_id INT REFERENCES users(id) ON DELETE SET NULL,
    status order_status DEFAULT 'pending',
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    odometer_in INT,
    odometer_out INT,
    notes TEXT
);

CREATE TABLE order_services (
    id SERIAL PRIMARY KEY,
    order_id INT REFERENCES service_orders(id) ON DELETE CASCADE,
    service_id INT REFERENCES services(id) ON DELETE CASCADE,
    final_price DECIMAL(10, 2) NOT NULL,
    technician_notes TEXT,
    before_photo_url TEXT,
    after_photo_url TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    duration_actual_mins INT
);

CREATE TABLE order_parts (
    id SERIAL PRIMARY KEY,
    order_id INT REFERENCES service_orders(id) ON DELETE CASCADE,
    part_name VARCHAR(255) NOT NULL,
    part_number VARCHAR(100),
    quantity INT NOT NULL DEFAULT 1,
    unit_cost DECIMAL(10, 2) NOT NULL,
    markup_percent DECIMAL(5, 2) DEFAULT 0,
    final_price DECIMAL(10, 2) NOT NULL,
    supplier VARCHAR(255),
    warranty_months INT DEFAULT 0
);

CREATE TABLE job_status_logs (
    id SERIAL PRIMARY KEY,
    order_id INT REFERENCES service_orders(id) ON DELETE CASCADE,
    status order_status NOT NULL,
    changed_by INT REFERENCES users(id) ON DELETE SET NULL,
    notes TEXT,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
