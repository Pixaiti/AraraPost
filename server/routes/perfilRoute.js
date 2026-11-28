const express = require('express');
const router = express.Router();

const { buscarPerfil } = require('../controllers/perfilController');

router.get('/:id', buscarPerfil);

module.exports = router;