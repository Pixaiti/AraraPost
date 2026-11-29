const express = require('express');
const router = express.Router();

const { buscarPerfil, atualizarFoto } = require('../controllers/perfilController');
const { autenticarUsuario } = require('../middlewares/autenticacao');
const { receberImagem } = require('../middlewares/upload');

// Rota fixa antes de "/:id"
router.put('/foto', autenticarUsuario, receberImagem('foto'), atualizarFoto);
router.get('/:id', buscarPerfil);

module.exports = router;