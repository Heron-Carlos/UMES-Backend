const { Router } = require('express');
const validationController = require('../controllers/validation.controller');

const router = Router();

router.post('/', validationController.validate);

module.exports = router;
