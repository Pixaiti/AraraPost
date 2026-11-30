const express = require('express');
const router = express.Router();

const {
    buscarPerfil,
    atualizarFoto,
    atualizarNome,          // [NOVO]
    definirEmailPublico     // [NOVO]
} = require('../controllers/perfilController');
const { autenticarUsuario } = require('../middlewares/autenticacao');
const { receberImagem } = require('../middlewares/upload');

// Rotas fixas antes de "/:id"
router.put('/foto', autenticarUsuario, receberImagem('foto'), atualizarFoto);
router.put('/nome', autenticarUsuario, atualizarNome);                  // [NOVO]
router.put('/email-publico', autenticarUsuario, definirEmailPublico);   // [NOVO]
router.get('/:id', buscarPerfil);

module.exports = router;