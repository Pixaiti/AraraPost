const express = require('express');
const router = express.Router();

const {
    criarProjeto,
    listarMeusProjetos,
    listarProjetosCurtidos,
    buscarProjeto,
    curtirProjeto,
    registrarVisualizacao
} = require('../controllers/projetoController');

const {
    autenticarUsuario
} = require('../middlewares/autenticacao');

// Rotas fixas ("/meus" e "/curtidos") ficam antes de "/:id",
// senão o Express trataria "meus" como um id.
router.post('/', autenticarUsuario, criarProjeto);
router.get('/meus', autenticarUsuario, listarMeusProjetos);
router.get('/curtidos', autenticarUsuario, listarProjetosCurtidos);
router.get('/:id', autenticarUsuario, buscarProjeto);
router.post('/:id/curtir', autenticarUsuario, curtirProjeto);
router.post('/:id/visualizar', autenticarUsuario, registrarVisualizacao);

module.exports = router;