const { lerObjeto, chaveValida } = require('../services/storage');

// Entrega uma imagem guardada no bucket (bucket privado: só o back-end tem as credenciais)
async function servirArquivo(req, res) {
    const chave = `${req.params.pasta}/${req.params.arquivo}`;

    if (!chaveValida(chave)) {
        return res.status(404).json({ erro: 'Arquivo não encontrado.' });
    }

    try {
        const objeto = await lerObjeto(chave);

        res.set({
            'Content-Type': objeto.ContentType || 'application/octet-stream',
            'Cache-Control': 'public, max-age=31536000, immutable',
            'X-Content-Type-Options': 'nosniff',
            // o front (localhost:5173) exibe a imagem vinda de outra origem (localhost:3000)
            'Cross-Origin-Resource-Policy': 'cross-origin'
        });
        if (objeto.ContentLength != null) {
            res.set('Content-Length', String(objeto.ContentLength));
        }

        objeto.Body.on('error', (erro) => {
            console.error('Erro ao transmitir arquivo:', erro);
            res.destroy(erro);
        });
        objeto.Body.pipe(res);

    } catch (erro) {
        if (erro.name === 'NoSuchKey' || erro.$metadata?.httpStatusCode === 404) {
            return res.status(404).json({ erro: 'Arquivo não encontrado.' });
        }

        console.error('Erro ao buscar arquivo no bucket:', erro);
        return res.status(500).json({ erro: 'Não foi possível carregar o arquivo.' });
    }
}

module.exports = { servirArquivo };
