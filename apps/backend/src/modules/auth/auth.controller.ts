import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { AuthRequest } from '../../middleware/auth';
import { pool } from '../../config/db';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      const result = await authService.register(req.body);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const result = await authService.login(req.body.email, req.body.password);
      res.cookie('accessToken', result.accessToken, {
        httpOnly: true,
        secure: false, // development
        sameSite: 'lax',
        maxAge: 15 * 60 * 1000,
      });
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: false, // development
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      res.status(200).json(result);
    } catch (error: any) {
      res.status(401).json({ message: error.message });
    }
  }

  async me(req: AuthRequest, res: Response) {
    try {
      const token = req.cookies.accessToken || req.headers.authorization?.split(' ')[1];
      if (!token) {
        return res.status(200).json(null);
      }

      let decoded;
      try {
        decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as any;
      } catch (err) {
        return res.status(200).json(null);
      }

      const userRes = await pool.query(
        `SELECT u.id, u.email, u.phone, u.role, u.is_active, u.created_at,
                cp.full_name, cp.avatar_url, cp.loyalty_points,
                sp.full_name as staff_name, sp.designation, sp.employee_id, sp.workshop_location_id
         FROM users u
         LEFT JOIN customer_profiles cp ON u.id = cp.user_id
         LEFT JOIN staff_profiles sp ON u.id = sp.user_id
         WHERE u.id = $1`,
        [decoded.id]
      );
      if (userRes.rows.length === 0) {
        return res.status(200).json(null);
      }
      
      const u = userRes.rows[0];
      const fullName = u.full_name || u.staff_name || u.email;
      res.status(200).json({ 
        id: u.id, 
        email: u.email, 
        phone: u.phone, 
        role: u.role, 
        fullName, 
        avatarUrl: u.avatar_url, 
        designation: u.designation, 
        employeeId: u.employee_id, 
        loyaltyPoints: u.loyalty_points,
        workshopLocationId: u.workshop_location_id 
      });
    } catch (error: any) {
      res.status(200).json(null);
    }
  }

  async refresh(req: Request, res: Response) {
    try {
      const token = req.cookies.refreshToken;
      if (!token) throw new Error('No refresh token');
      const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as any;
      
      const crypto = require('crypto');
      const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

      const tokenRes = await pool.query(
        `SELECT * FROM refresh_tokens WHERE user_id = $1 AND token_hash = $2 AND revoked = false AND expires_at > NOW()`,
        [decoded.id, hashedToken]
      );
      if (tokenRes.rows.length === 0) {
        throw new Error('Invalid refresh token');
      }

      const userRes = await pool.query('SELECT id, email, role FROM users WHERE id = $1', [decoded.id]);
      const user = userRes.rows[0];

      const accessToken = jwt.sign({ id: user.id, email: user.email, role: user.role }, env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
      res.cookie('accessToken', accessToken, { httpOnly: true, secure: false, sameSite: 'lax', maxAge: 15 * 60 * 1000 });
      res.status(200).json({ accessToken });
    } catch (error: any) {
      res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
  }

  async logout(req: Request, res: Response) {
    const token = req.cookies.refreshToken;
    if (token) {
      try {
        const crypto = require('crypto');
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
        await pool.query(
          `UPDATE refresh_tokens SET revoked = true WHERE token_hash = $1`,
          [hashedToken]
        );
      } catch (_) {}
    }
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.status(200).json({ message: 'Logged out successfully' });
  }
}
