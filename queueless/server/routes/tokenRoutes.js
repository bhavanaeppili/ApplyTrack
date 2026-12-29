import express from 'express';
import { body } from 'express-validator';
import { bookToken, getMyBookings, getTokenById, cancelToken } from '../controllers/tokenController.js';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/my', getMyBookings);

router.post(
  '/',
  [
    body('clinicId').notEmpty().withMessage('Please select a clinic.'),
    body('serviceId').notEmpty().withMessage('Please select a doctor or service.'),
    body('patientName').trim().isLength({ min: 2, max: 80 }).withMessage('Patient name is required.'),
    body('patientPhone').trim().isLength({ min: 7, max: 25 }).withMessage('Valid contact phone number is required.'),
    body('patientAge').optional({ checkFalsy: true }).isInt({ min: 0, max: 120 }).withMessage('Age must be between 0 and 120.'),
    body('notes').optional().trim().isLength({ max: 400 }).withMessage('Notes must be under 400 characters.'),
    handleValidation,
  ],
  bookToken
);

router.get('/:id', getTokenById);
router.patch('/:id/cancel', cancelToken);

export default router;
