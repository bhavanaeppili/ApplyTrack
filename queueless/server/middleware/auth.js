import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { dataService } from '../services/dataService.js';

// If JWT_SECRET is not set in development/demo mode, generate a strong ephemeral secret at runtime
const EPHEMERAL_SECRET = crypto.randomBytes(48).toString('hex');

export const getJwtSecret = () => {
  const configured = (process.env.JWT_SECRET || '').trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  return EPHEMERAL_SECRET;
};

export const signToken = (user) => {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      clinicId: user.clinicId || null,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in to continue.',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());

    const user = await dataService.findUserById(decoded.sub, false);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Your session is no longer valid. Please log in again.',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.',
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
    });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action.',
      });
    }
    next();
  };
};
