const pool = require('../config/database');
const { enviarImagem, removerPorChave, removerPorUrl } = require('../services/storage');

async function buscarPerfil(req, res) {
    const { id } = req.params;

    try {
        const usuario = await pool.query(
            `SELECT idusuario, nome, perfil, email, emailpublico            -- [ALTERADO] + email, emailpublico
             FROM usuario
             WHERE idusuario = $1`,
            [id]
        );

        if (usuario.rows.length === 0) {
            return res.status(404).json({
                erro: 'Usuário não encontrado.'
            });
        }

        const dados = usuario.rows[0];                                  // [NOVO]

        return res.status(200).json({                                   // [ALTERADO]
            idusuario: dados.idusuario,
            nome: dados.nome,
            perfil: dados.perfil,
            emailPublico: dados.emailpublico,                           // [NOVO] o front usa para o estado do botão
            email: dados.emailpublico ? dados.email : null              // [NOVO] e-mail só sai se o dono liberou
        });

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

// [NOVO] Altera o nome. O id vem do token (req.usuario), nunca da URL,
// então cada pessoa só altera o próprio nome.
async function atualizarNome(req, res) {
    const idUsuario = req.usuario.idusuario;
    const nome = typeof req.body?.nome === 'string' ? req.body.nome.trim() : '';

    if (!nome) {
        return res.status(400).json({ erro: 'Digite um nome.' });
    }
    if (nome.length > 150) {
        return res.status(400).json({ erro: 'O nome deve ter no máximo 150 caracteres.' });
    }

    try {
        const atualizado = await pool.query(
            `UPDATE usuario
             SET nome = $1
             WHERE idusuario = $2
             RETURNING idusuario, nome`,
            [nome, idUsuario]
        );

        if (atualizado.rows.length === 0) {
            return res.status(404).json({ erro: 'Usuário não encontrado.' });
        }

        return res.status(200).json({
            mensagem: 'Nome atualizado!',
            usuario: atualizado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao atualizar nome:', erro);
        return res.status(500).json({ erro: 'Não foi possível atualizar o nome.' });
    }
}

// [NOVO] Liga/desliga a exibição do e-mail no perfil. Só o dono (token) altera.
async function definirEmailPublico(req, res) {
    const idUsuario = req.usuario.idusuario;
    const mostrar = req.body?.mostrar;

    if (typeof mostrar !== 'boolean') {
        return res.status(400).json({ erro: 'Informe se o e-mail deve ser mostrado.' });
    }

    try {
        const atualizado = await pool.query(
            `UPDATE usuario
             SET emailpublico = $1
             WHERE idusuario = $2
             RETURNING emailpublico`,
            [mostrar, idUsuario]
        );

        if (atualizado.rows.length === 0) {
            return res.status(404).json({ erro: 'Usuário não encontrado.' });
        }

        return res.status(200).json({
            mensagem: 'Configuração de e-mail atualizada!',
            emailPublico: atualizado.rows[0].emailpublico
        });

    } catch (erro) {
        console.error('Erro ao atualizar exibição do e-mail:', erro);
        return res.status(500).json({ erro: 'Não foi possível atualizar a exibição do e-mail.' });
    }
}

module.exports = {
    buscarPerfil,
    atualizarFoto,
    atualizarNome,          // [NOVO]
    definirEmailPublico     // [NOVO]
};