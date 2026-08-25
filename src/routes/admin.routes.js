const { Router } = require('express');
const { body } = require('express-validator');
const adminController = require('../controllers/admin.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

const router = Router();

const VALID_STATUSES = [
  'pending_payment',
  'payment_review',
  'payment_approved',
  'card_production',
  'card_delivered',
  'active',
];

const updateStatusValidation = [
  body('status').isIn(VALID_STATUSES).withMessage('Status inválido.'),
];

router.use(authMiddleware);

router.get('/stats', adminController.getDashboardStats);
router.get('/registrations', adminController.listRegistrations);
router.get('/registrations/:id', adminController.getRegistration);
router.get('/registrations/:id/file-urls', adminController.getFileUrls);
router.patch('/registrations/:id/card-code', adminController.setCardCode);
router.patch(
  '/registrations/:id/status',
  updateStatusValidation,
  validate,
  adminController.updateStatus
);
router.get('/validations', adminController.listValidations);

module.exports = router;
