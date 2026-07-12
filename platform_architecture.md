# Platform System Logic & Architecture

Here is an overview of how the default logic, backend services, database schema, and staff roles operate in the **Car Service Platform**.

---

## 🔑 1. Authentication & Role Authorization (`auth` & `staff`)
The system uses JWT‑based session authentication with roles mapping directly to access levels:
- **Roles**:
  - `super_admin`: Full system control (locations, billing, dashboard access).
  - `manager`: Controls location‑specific operations, assigns technicians, edits bookings.
  - `receptionist`: Handles check‑ins, customer registrations, and physical booking intakes.
  - `technician`: Updates work orders, runs diagnostics, updates service item statuses.
  - `customer`: Views service history, updates vehicles, schedules bookings.
- **Access Flow**:
  - Access tokens are passed via authorization headers.
  - Routes are protected by role validation middleware (`allowedRoles`).

---

## 📅 2. Service Booking Workflow (`bookings`)
- **Capacity Scheduling**:
  - Bookings are made for specific **Locations**.
  - Each location has configured **Service Bays** (e.g., standard lifts, alignment bays).
  - The booking engine verifies bay availability and schedules bookings for open slots.
- **Status Progression**:
  - `pending` (Scheduled) &rarr; `checked_in` (Vehicle arrived at shop) &rarr; `in_progress` (Assigned to technician) &rarr; `completed` &rarr; `cancelled`.

---

## 🛠️ 3. Work Orders & Service Execution (`orders`)
When a car is checked in, the receptionist or manager converts the booking into a **Work Order**:
- **Technician Assignment**:
  - A technician is assigned to the work order.
  - Technicians use their dashboard to log progress on individual checklist tasks (e.g., "Drain oil", "Replace filter").
- **Parts & Billing**:
  - Extra service items or parts can be added to the work order dynamically by the manager or technician.
  - Generates invoices with service base prices + parts cost + tax.

---

## 🗄️ 4. Database Seeding & Setup (`backend/src/db`)
On database synchronization, the seeder imports:
- **Locations**: Default service centers.
- **Bays**: Assigned service bays per location.
- **Services**: Default categories (Mechanical, Electrical, A/C) and pricing.
- **Users**: Admin credentials (`admin@carcare.com`) and default staff logins.
