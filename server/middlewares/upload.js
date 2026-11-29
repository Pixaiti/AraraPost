const multer = require('multer');
const { TAMANHO_MAXIMO } = require('../services/storage');

// O arquivo fica só na memória: o back-end repassa direto ao bucket, sem gravar em disco
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: TAMANHO_MAXIMO,
        files: 1
    },
    fileFilter(req, file, cb) {
        if (!/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) {
            const erro = new Error('Envie uma imagem JPG, PNG, WEBP ou GIF.');
            erro.codigo = 'IMAGEM_INVALIDA';
            return cb(erro);
        }
        cb(null, true);
    }
});

// Recebe UMA imagem no campo indicado (multipart/form-data) e devolve erros em JSON.
// Requisições que não são multipart (ex.: JSON) passam direto, sem arquivo.
function receberImagem(campo) {
    const middleware = upload.single(campo);

    return (req, res, next) => {
        middleware(req, res, (erro) => {
            if (!erro) return next();

            if (erro instanceof multer.MulterError) {
                const mensagem = erro.code === 'LIMIT_FILE_SIZE'
                    ? 'A imagem deve ter no máximo 5 MB.'
                    : 'Envio de arquivo inválido.';
                return res.status(400).json({ erro: mensagem });
            }

            if (erro.codigo === 'IMAGEM_INVALIDA') {
                return res.status(400).json({ erro: erro.message });
            }

            console.error('Erro no upload:', erro);
            return res.status(500).json({ erro: 'Não foi possível receber o arquivo.' });
        });
    };
}

module.exports = { receberImagem };
