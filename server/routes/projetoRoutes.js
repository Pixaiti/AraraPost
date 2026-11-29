const express = require('express');
const router = express.Router();

const {
    criarProjeto,
    listarMeusProjetos,
    listarProjetosCurtidos,
    listarDestaque,      // NOVO
    listarPopular,       // NOVO
    listarRecentes,      // NOVO
    listarRecomendados,  // NOVO
    buscarProjetos,
    buscarProjeto,
    apagarProjeto,
    curtirProjeto,
    registrarVisualizacao
} = require('../controllers/projetoController');

const {
    autenticarUsuario
} = require('../middlewares/autenticacao');

const { receberImagem } = require('../middlewares/upload');

// Rotas fixas vêm antes de "/:id" para não serem confundidas com um id
router.get('/destaque', autenticarUsuario, listarDestaque);
router.get('/popular', autenticarUsuario, listarPopular);
router.get('/recentes', autenticarUsuario, listarRecentes);
router.get('/recomendados', autenticarUsuario, listarRecomendados);
router.get('/busca', autenticarUsuario, buscarProjetos); // pesquisa do header
router.post('/', autenticarUsuario, receberImagem('capa'), criarProjeto); // capa opcional (multipart)
router.get('/meus', autenticarUsuario, listarMeusProjetos);
router.get('/curtidos', autenticarUsuario, listarProjetosCurtidos);
router.get('/:id', autenticarUsuario, buscarProjeto);
router.delete('/:id', autenticarUsuario, apagarProjeto); // só o dono
router.post('/:id/curtir', autenticarUsuario, curtirProjeto);
router.post('/:id/visualizar', autenticarUsuario, registrarVisualizacao);

module.exports = router;