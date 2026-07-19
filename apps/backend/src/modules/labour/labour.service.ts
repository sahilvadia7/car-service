import { pool } from '../../config/db';

export class LabourService {
  async getTiers() {
    const res = await pool.query(`SELECT * FROM labour_rate_tiers ORDER BY sort_order, id`);
    return res.rows;
  }

  async createTier(data: any) {
    const { label, rate, isDefault, sortOrder } = data;
    if (isDefault) {
      await pool.query(`UPDATE labour_rate_tiers SET is_default = false`);
    }
    const res = await pool.query(
      `INSERT INTO labour_rate_tiers (label, rate, is_default, sort_order) VALUES ($1, $2, $3, $4) RETURNING *`,
      [label, rate, !!isDefault, sortOrder || 0]
    );
    return res.rows[0];
  }

  async updateTier(id: number, data: any) {
    const { label, rate, isDefault, sortOrder } = data;
    if (isDefault) {
      await pool.query(`UPDATE labour_rate_tiers SET is_default = false`);
    }

    const updates: string[] = [];
    const values: any[] = [];
    let idx = 1;
    if (label !== undefined) { updates.push(`label = $${idx++}`); values.push(label); }
    if (rate !== undefined) { updates.push(`rate = $${idx++}`); values.push(rate); }
    if (isDefault !== undefined) { updates.push(`is_default = $${idx++}`); values.push(isDefault); }
    if (sortOrder !== undefined) { updates.push(`sort_order = $${idx++}`); values.push(sortOrder); }

    if (updates.length === 0) {
      const res = await pool.query(`SELECT * FROM labour_rate_tiers WHERE id = $1`, [id]);
      return res.rows[0];
    }

    values.push(id);
    const res = await pool.query(
      `UPDATE labour_rate_tiers SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    if (res.rows.length === 0) throw new Error('Labour rate tier not found');
    return res.rows[0];
  }

  async deleteTier(id: number) {
    const res = await pool.query(`DELETE FROM labour_rate_tiers WHERE id = $1 RETURNING *`, [id]);
    if (res.rows.length === 0) throw new Error('Labour rate tier not found');
    return res.rows[0];
  }
}
