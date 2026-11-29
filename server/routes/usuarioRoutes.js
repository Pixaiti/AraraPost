
const express = require('express');
const router = express.Router();


const {
    cadastrarUsuario,
    buscarUsuarioAutenticado,
    loginUsuario,
    logoutUsuario
} = require('../controllers/usuarioController');

const {
    autenticarUsuario
} = require('../middlewares/autenticacao');



router.post('/', cadastrarUsuario);
router.post('/login', loginUsuario);
router.post('/logout', logoutUsuario);    
router.get(
    '/me',
    autenticarUsuario,
    buscarUsuarioAutenticado
);

module.exports = router;
