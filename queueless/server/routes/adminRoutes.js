import express from 'express';
import { body } from 'express-validator';
import {
  getDashboard,
  getQueue,
  callNextPatient,
  updateTokenStatus,
  togglePauseQueue,
  updateClinicSettings,
  addService,
  updateService,
  deleteService,
  getAnalytics,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboard);
router.get('/queue', getQueue);
router.post('/queue/call-next', callNextPatient);
router.patch(
  '/queue/pause',
  [body('paused').isBoolean().withMessage('paused flag must be boolean.'), handleValidation],
  togglePauseQueue
);
router.patch(
  '/queue/:tokenId/status',
  [
    body('status')
      .isIn(['waiting', 'called', 'serving', 'completed', 'skipped', 'cancelled'])
      .withMessage('Invalid status value.'),
    handleValidation,
  ],
  updateTokenStatus
);

router.put(
  '/clinic',
  [
    body('name').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Clinic name is required.'),
    body('avgConsultationMinutes')
      .optional()
      .isInt({ min: 3, max: 120 })
      .withMessage('Average consultation time must be 3–120 minutes.'),
    handleValidation,
  ],
  updateClinicSettings
);

router.post(
  '/services',
  [
    body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Service or doctor name is required.'),
    body('type').optional().isIn(['doctor', 'service']).withMessage('Type must be doctor or service.'),
    body('durationMinutes').optional().isInt({ min: 5, max: 120 }).withMessage('Duration must be 5–120 minutes.'),
    body('fee').optional().isFloat({ min: 0 }).withMessage('Fee must be zero or positive.'),
    handleValidation,
  ],
  addService
);
router.put('/services/:serviceId', updateService);
router.delete('/services/:serviceId', deleteService);

router.get('/analytics', getAnalytics);

export default router;
