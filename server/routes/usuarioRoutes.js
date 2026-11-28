
const express = require('express');
const router = express.Router();


const {
    cadastrarUsuario,
    buscarUsuarioAutenticado
} = require('../controllers/usuarioController');

const {
    autenticarUsuario
} = require('../middlewares/autenticacao');

router.get(
    '/me',
    autenticarUsuario,
    buscarUsuarioAutenticado
);

router.post('/', cadastrarUsuario);

module.exports = router;
