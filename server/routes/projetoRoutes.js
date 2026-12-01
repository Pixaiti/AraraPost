const express = require('express');
const router = express.Router();

const {
    criarProjeto,
    listarMeusProjetos,
    listarProjetosDoUsuario,
    listarProjetosCurtidos,
    listarDestaque,
    listarPopular,
    listarRecentes,
    listarRecomendados,
    buscarProjetos,
    buscarProjeto,
    apagarProjeto,
    curtirProjeto,
    registrarVisualizacao
} = require('../controllers/projetoController');

const {
    autenticarUsuario,
    autenticarOpcional
} = require('../middlewares/autenticacao');

const { receberImagem } = require('../middlewares/upload');

router.get('/destaque', listarDestaque);
router.get('/popular', listarPopular);
router.get('/recentes', listarRecentes);
router.get('/recomendados', autenticarOpcional, listarRecomendados);
router.get('/busca', buscarProjetos);
router.post('/', autenticarUsuario, receberImagem('capa'), criarProjeto);
router.get('/meus', autenticarUsuario, listarMeusProjetos);
router.get('/curtidos', autenticarUsuario, listarProjetosCurtidos);
router.get('/usuario/:id', listarProjetosDoUsuario);
router.get('/:id', autenticarOpcional, buscarProjeto);
router.delete('/:id', autenticarUsuario, apagarProjeto);
router.post('/:id/curtir', autenticarUsuario, curtirProjeto);
router.post('/:id/visualizar', autenticarOpcional, registrarVisualizacao);

module.exports = router;
