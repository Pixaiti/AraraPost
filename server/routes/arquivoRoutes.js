const express = require('express');
const router = express.Router();

const { servirArquivo } = require('../controllers/arquivoController');

// Pública: é o <img src> do front. As chaves são UUIDs impossíveis de adivinhar.
router.get('/:pasta/:arquivo', servirArquivo);

module.exports = router;
