const { Router } = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

const router = Router();

const loginValidation = [
  body('email').isEmail().withMessage('Email inválido.'),
  body('password').notEmpty().withMessage('Senha obrigatória.'),
];

const createAdminValidation = [
  body('name').notEmpty().withMessage('Nome obrigatório.'),
  body('email').isEmail().withMessage('Email inválido.'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Senha deve ter no mínimo 8 caracteres.'),
];

router.post('/login', loginValidation, validate, authController.login);
router.get('/admins', authMiddleware, authController.listAdmins);
router.post('/admins', authMiddleware, createAdminValidation, validate, authController.createAdmin);
router.delete('/admins/:id', authMiddleware, authController.removeAdmin);

module.exports = router;
