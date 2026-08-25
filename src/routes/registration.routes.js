const { Router } = require('express');
const { body } = require('express-validator');
const registrationController = require('../controllers/registration.controller');
const { upload, handleMulterError } = require('../middlewares/upload.middleware');
const validate = require('../middlewares/validate.middleware');

const router = Router();

const createValidation = [
  body('name').notEmpty().withMessage('Nome obrigatório.'),
  body('email').isEmail().withMessage('Email inválido.'),
  body('cpf')
    .matches(/^\d{11}$/)
    .withMessage('CPF deve conter 11 dígitos numéricos.'),
  body('phone').notEmpty().withMessage('Telefone obrigatório.'),
  body('birth_date').isISO8601().withMessage('Data de nascimento inválida.'),
  body('gender').notEmpty().withMessage('Gênero obrigatório.'),
  body('education_level').notEmpty().withMessage('Escolaridade obrigatória.'),
  body('school_name').notEmpty().withMessage('Nome da escola obrigatório.'),
  body('grade').notEmpty().withMessage('Série/curso obrigatório.'),
  body('shift').notEmpty().withMessage('Turno obrigatório.'),
];

router.post('/', createValidation, validate, registrationController.create);
router.get('/pix', registrationController.getPixInfo);
router.get('/cpf/:cpf', registrationController.getByCpf);
router.get('/activate/:token', registrationController.activateCard);
router.post('/activate', registrationController.activateByCode);

router.patch(
  '/:id/photo',
  upload.single('photo'),
  handleMulterError,
  registrationController.uploadPhoto
);

router.patch(
  '/:id/document',
  upload.single('document'),
  handleMulterError,
  registrationController.uploadDocument
);

router.patch(
  '/:id/proof',
  upload.single('proof'),
  handleMulterError,
  registrationController.uploadProof
);

module.exports = router;
