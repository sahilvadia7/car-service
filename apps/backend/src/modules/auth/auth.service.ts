import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../../config/db';
import { env } from '../../config/env';
import { EmailService } from '../email/email.service';

const emailService = new EmailService();

export class AuthService {
  async register(data: any) {
    const { email, password, fullName, phone } = data;
    
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      const checkUser = await client.query('SELECT id FROM users WHERE email = $1', [email]);
      if (checkUser.rows.length > 0) throw new Error('Email already in use');

      const hash = await bcrypt.hash(password, 12);

      const userRes = await client.query(
        `INSERT INTO users (email, phone, password_hash, role, is_verified, is_active) 
         VALUES ($1, $2, $3, 'customer', false, true) RETURNING id, email, role`,
        [email, phone || null, hash]
      );
      
      const user = userRes.rows[0];

      await client.query(
        `INSERT INTO customer_profiles (user_id, full_name) VALUES ($1, $2)`,
        [user.id, fullName]
      );

      await client.query('COMMIT');

      // Send welcome email async (don't block response)
      emailService.sendWelcomeEmail(email, fullName).catch(() => {});

      return { user, message: 'Registration successful. Welcome to CarCare Pro!' };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async login(email: string, pass: string) {
    const userRes = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userRes.rows.length === 0) throw new Error('Invalid credentials');
    
    const user = userRes.rows[0];
    if (!user.is_active) throw new Error('Account is disabled. Please contact support.');

    const valid = await bcrypt.compare(pass, user.password_hash);
    if (!valid) throw new Error('Invalid credentials');

    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      env.JWT_ACCESS_SECRET,
      { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
      { id: user.id },
      env.JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    const crypto = require('crypto');
    const hashedToken = crypto.createHash('sha256').update(refreshToken).digest('hex');

    await pool.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, expires_at) 
       VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
      [user.id, hashedToken]
    );

    // Get profile info (full name, location)
    let fullName = user.email;
    let workshopLocationId = null;

    const profileRes = await pool.query(
      `SELECT full_name, NULL as workshop_location_id FROM customer_profiles WHERE user_id = $1
       UNION ALL
       SELECT full_name, workshop_location_id FROM staff_profiles WHERE user_id = $1`,
      [user.id]
    );
    
    if (profileRes.rows.length > 0) {
      fullName = profileRes.rows[0].full_name;
      workshopLocationId = profileRes.rows[0].workshop_location_id;
    }

    return {
      user: { 
        id: user.id, 
        email: user.email, 
        role: user.role, 
        fullName,
        workshopLocationId
      },
      accessToken,
      refreshToken
    };
  }
}
