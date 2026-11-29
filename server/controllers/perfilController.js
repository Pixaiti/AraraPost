const pool = require('../config/database');
const { enviarImagem, removerPorChave, removerPorUrl } = require('../services/storage');

async function buscarPerfil(req, res) {
    const { id } = req.params;

    try {
        const usuario = await pool.query(
            `SELECT idusuario, nome, perfil
             FROM usuario
             WHERE idusuario = $1`,
            [id]
        );

        if (usuario.rows.length === 0) {
            return res.status(404).json({
                erro: 'Usuário não encontrado.'
            });
        }

        return res.status(200).json(usuario.rows[0]);

    } catch (erro) {
        console.error('Erro ao buscar perfil:', erro);

        return res.status(500).json({
            erro: 'Não foi possível buscar o perfil.'
        });
    }
}

// Troca a foto de perfil: front -> back-end -> bucket -> URL -> banco -> front
async function atualizarFoto(req, res) {
    const idUsuario = req.usuario.idusuario;

    if (!req.file) {
        return res.status(400).json({ erro: 'Envie uma imagem.' });
    }

    // 1) bucket + 2) URL
    let enviada;
    try {
        enviada = await enviarImagem(req.file.buffer, 'perfis');
    } catch (erro) {
        if (erro.codigo === 'IMAGEM_INVALIDA') {
            return res.status(400).json({ erro: erro.message });
        }

        console.error('Erro ao enviar foto de perfil ao bucket:', erro);
        return res.status(500).json({ erro: 'Não foi possível enviar a imagem.' });
    }

    // 3) banco
    try {
        const anterior = await pool.query(
            'SELECT perfil FROM usuario WHERE idusuario = $1',
            [idUsuario]
        );

        if (anterior.rows.length === 0) {
            await removerPorChave(enviada.chave).catch(() => {});
            return res.status(404).json({ erro: 'Usuário não encontrado.' });
        }

        const atualizado = await pool.query(
            `UPDATE usuario
             SET perfil = $1
             WHERE idusuario = $2
             RETURNING perfil`,
            [enviada.url, idUsuario]
        );

        // apaga a foto antiga do bucket (se for uma foto enviada por nós)
        await removerPorUrl(anterior.rows[0].perfil);

        // 4) devolve a URL para o front
        return res.status(200).json({
            mensagem: 'Foto de perfil atualizada!',
            perfil: atualizado.rows[0].perfil
        });

    } catch (erro) {
        // não deixa a imagem órfã no bucket se o banco falhou
        await removerPorChave(enviada.chave).catch(() => {});

        console.error('Erro ao salvar foto de perfil:', erro);
        return res.status(500).json({ erro: 'Não foi possível atualizar a foto de perfil.' });
    }
}

module.exports = { buscarPerfil, atualizarFoto };
