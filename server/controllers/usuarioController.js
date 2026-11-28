
const pool = require('../config/database');
const { randomUUID } = require('crypto');
const bcrypt = require('bcrypt');

async function cadastrarUsuario(req, res) {
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const { nome, email, gitHub, linkedIn, senha } = req.body;

    // Validação básica
    if (!nome || !email || !senha) {
        return res.status(400).json({
            erro: 'Nome, e-mail e senha são obrigatórios.'
        });
    }

    if (!emailValido.test(email.trim())) {
        return res.status(400).json({
            erro: 'Digite um endereço de e-mail válido.'
        });
    }
    
    if (!emailValido.test(email.trim())) {
        return res.status(400).json({
            erro: 'Digite um endereço de e-mail válido.'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Gera o identificador único
        const authId = randomUUID();

        // Gera o hash da senha
        const senhaHash = await bcrypt.hash(senha, 12);

        // Cadastra o usuário
        const usuario = await client.query(
            `INSERT INTO usuario
            (authid, nome, email, github, linkedin, senha_hash)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING idusuario, authid, nome, email`,
            [
                authId,
                nome.trim(),
                email.trim().toLowerCase(),
                gitHub || null,
                linkedIn || null,
                senhaHash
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
