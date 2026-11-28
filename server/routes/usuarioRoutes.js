
const express = require('express');
const router = express.Router();


const {
    cadastrarUsuario,
    buscarUsuarioAutenticado,
    loginUsuario
} = require('../controllers/usuarioController');

const {
    autenticarUsuario
} = require('../middlewares/autenticacao');



router.post('/', cadastrarUsuario);
router.post('/login', loginUsuario);    
router.get(
    '/me',
    autenticarUsuario,
    buscarUsuarioAutenticado
);

module.exports = router;
