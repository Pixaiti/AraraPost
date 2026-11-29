
const pool = require('../config/database');
const jwt = require('jsonwebtoken');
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

        // Gera o token de autenticação
        const token = jwt.sign(
            {
                idusuario: usuario.rows[0].idusuario,
                authid: usuario.rows[0].authid
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '7d'
            }
        );

        await client.query('COMMIT');

        // Cria o cookie de autenticação
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/'
        });

        // Retorna os dados do usuário
        return res.status(201).json({
            mensagem: 'Usuário cadastrado e autenticado com sucesso!',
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

async function buscarUsuarioAutenticado(req, res) {
    try {
        const idUsuario = req.usuario.idusuario;

        const resultado = await pool.query(
            `SELECT
                idusuario,
                authid,
                nome,
                email,
                perfil
             FROM usuario
             WHERE idusuario = $1`,
            [idUsuario]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Usuário não encontrado.'
            });
        }

        return res.status(200).json({
            usuario: resultado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao buscar usuário:', erro);

        return res.status(500).json({
            erro: 'Não foi possível recuperar o usuário.'
        });
    }
}


async function loginUsuario(req, res) {
    const { email, senha } = req.body;

    if (!email || !senha) {
        return res.status(400).json({
            erro: 'E-mail e senha são obrigatórios.'
        });
    }

    try {
        // Procura o usuário pelo e-mail
        const resultado = await pool.query(
            `SELECT
                idusuario,
                authid,
                nome,
                email,
                senha_hash
             FROM usuario
             WHERE email = $1`,
            [email.trim().toLowerCase()]
        );

        if (resultado.rows.length === 0) {
            return res.status(401).json({
                erro: 'E-mail ou senha incorretos.'
            });
        }

        const usuario = resultado.rows[0];

        // Compara a senha informada com o hash armazenado
        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha_hash
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                erro: 'E-mail ou senha incorretos.'
            });
        }

        // Gera o JWT
        const token = jwt.sign(
            {
                idusuario: usuario.idusuario,
                authid: usuario.authid
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '7d'
            }
        );

        // Cria o cookie de autenticação
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/'
        });

        return res.status(200).json({
            mensagem: 'Login realizado com sucesso!',
            usuario: {
                idusuario: usuario.idusuario,
                authid: usuario.authid,
                nome: usuario.nome,
                email: usuario.email
            }
        });

    } catch (erro) {
        console.error('Erro no login:', erro);

        return res.status(500).json({
            erro: 'Não foi possível realizar o login.'
        });
    }
}

// Encerra a sessão: apaga o cookie "token" (mesmas opções usadas ao criá-lo)
function logoutUsuario(req, res) {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/'
    });

    return res.status(200).json({
        mensagem: 'Logout realizado com sucesso!'
    });
}

module.exports = {
    cadastrarUsuario,
    buscarUsuarioAutenticado,
    loginUsuario,
    logoutUsuario
};