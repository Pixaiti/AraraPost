
const pool = require('../config/database');
const { randomUUID } = require('crypto');

async function cadastrarUsuario(req, res) {
    const { nome, email, gitHub, linkedIn } = req.body;

    // Validação básica
    if (!nome || !email) {
        return res.status(400).json({
            erro: 'Nome e e-mail são obrigatórios.'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Gera o identificador único
        const authId = randomUUID();

        // Cadastra o usuário
        const usuario = await client.query(
            `INSERT INTO usuario
                (authid, nome, email, github, linkedin)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING idusuario, authid, nome, email`,
            [
                authId,
                nome.trim(),
                email.trim().toLowerCase(),
                gitHub || null,
                linkedIn || null
            ]
        );

        const idUsuario = usuario.rows[0].idusuario;

        // Inicializa todas as tags com peso zero
        await client.query(
            `INSERT INTO usuario_tag (idusuario, idtag, peso)
             SELECT $1, idtag, 0
             FROM tag`,
            [idUsuario]
        );

        await client.query('COMMIT');

        return res.status(201).json({
            mensagem: 'Usuário cadastrado com sucesso!',
            usuario: usuario.rows[0]
        });

    } catch (erro) {
        await client.query('ROLLBACK');

        console.error('Erro no cadastro:', erro);

        if (erro.code === '23505') {
            return res.status(409).json({
                erro: 'Este e-mail já está cadastrado.'
            });
        }

        return res.status(500).json({
            erro: 'Não foi possível cadastrar o usuário.'
        });

    } finally {
        client.release();
    }
}

module.exports = { cadastrarUsuario };
