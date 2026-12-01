const express = require('express');
const router = express.Router();

const {
    cadastrarUsuario,
    checarEmail,
    confirmarEmail,
    reenviarConfirmacao,
    buscarUsuarioAutenticado,
    loginUsuario,
    logoutUsuario,
    alterarSenha,   // [NOVO]
    excluirConta    // [NOVO]
} = require('../controllers/usuarioController');

const {
    autenticarUsuario
} = require('../middlewares/autenticacao');

router.post('/', cadastrarUsuario);
router.post('/verificar-email', checarEmail);
router.get('/confirmar-email', confirmarEmail);
router.post('/reenviar-confirmacao', reenviarConfirmacao);
router.post('/login', loginUsuario);
router.post('/logout', logoutUsuario);
router.get(
    '/me',
    autenticarUsuario,
    buscarUsuarioAutenticado
);
router.put('/senha', autenticarUsuario, alterarSenha);   // [NOVO]
router.delete('/me', autenticarUsuario, excluirConta);   // [NOVO]

module.exports = router;