import { pool } from '../../config/db';

export class ServicesCatalogueService {
  async getCategories() {
    const res = await pool.query('SELECT * FROM service_categories ORDER BY display_order ASC');
    return res.rows;
  }

  async getServicesByCategory(categoryId: number) {
    const res = await pool.query('SELECT * FROM services WHERE category_id = $1 AND is_active = true', [categoryId]);
    return res.rows;
  }

  async getServices() {
    const res = await pool.query('SELECT * FROM services WHERE is_active = true');
    return res.rows;
  }
}
