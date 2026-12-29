import express from 'express';
import { body } from 'express-validator';
import { register, login, getMe, updateProfile } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
    body('email').trim().isEmail().withMessage('Please provide a valid email address.').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
    body('phone').optional({ checkFalsy: true }).trim().isLength({ min: 7, max: 25 }).withMessage('Please provide a valid phone number.'),
    body('age').optional({ checkFalsy: true }).isInt({ min: 0, max: 120 }).withMessage('Age must be between 0 and 120.'),
    body('role').optional().isIn(['patient', 'admin']).withMessage('Invalid account role.'),
    handleValidation,
  ],
  register
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Please provide a valid email address.').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.'),
    handleValidation,
  ],
  login
);

router.get('/me', protect, getMe);

router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
    body('phone').optional({ checkFalsy: true }).trim().isLength({ min: 7, max: 25 }).withMessage('Please provide a valid phone number.'),
    body('age').optional({ checkFalsy: true }).isInt({ min: 0, max: 120 }).withMessage('Age must be between 0 and 120.'),
    handleValidation,
  ],
  updateProfile
);

export default router;
