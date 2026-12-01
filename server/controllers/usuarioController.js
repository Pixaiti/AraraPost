const pool = require('../config/database');
const jwt = require('jsonwebtoken');
const { randomUUID, randomBytes, createHash } = require('crypto');
const bcrypt = require('bcrypt');
const { removerPorUrl } = require('../services/storage');
const { verificarEmail } = require('../services/verificarEmail');
const { enviarEmailConfirmacao } = require('../services/email');

const sha256 = (texto) => createHash('sha256').update(texto).digest('hex');

// Gera um token novo, guarda só o hash no banco e envia o link por e-mail
async function enviarConfirmacao(executor, idUsuario, email, nome) {
    const token = randomBytes(32).toString('hex');

    await executor.query(
        `UPDATE usuario
            SET token_verificacao_hash = $1,
                token_verificacao_expira = NOW() + INTERVAL '24 hours'
          WHERE idusuario = $2`,
        [sha256(token), idUsuario]
    );

    const base = process.env.API_PUBLIC_URL || `http://localhost:${process.env.PORT || 3000}`;
    const link = `${base.replace(/\/+$/, '')}/api/usuarios/confirmar-email?token=${token}`;

    await enviarEmailConfirmacao(email, nome, link);
}

function redirecionarConfirmacao(res, status) {
    const front = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '');
    return res.redirect(`${front}/confirmar-email?status=${status}`);
}

const ehProducao = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);

const opcoesCookie = {
    httpOnly: true,
    secure: ehProducao,
    sameSite: ehProducao ? 'none' : 'lax',
    path: '/'
};

// Verificação avulsa (ex.: checar o e-mail enquanto a pessoa digita)
async function checarEmail(req, res) {
    const resultado = await verificarEmail(req.body?.email);
    return res.status(200).json(resultado);
}

async function cadastrarUsuario(req, res) {
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const { nome, email, gitHub, linkedIn, senha } = req.body;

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

    const verificacao = await verificarEmail(email);

    if (!verificacao.valido) {
        return res.status(400).json({ erro: verificacao.motivo });
    }

    // E-mail já cadastrado e AINDA NÃO confirmado: atualiza os dados e reenvia o link
    // (assim a pessoa não fica presa se o primeiro e-mail se perdeu)
    try {
        const existente = await pool.query(
            'SELECT idusuario, email, email_verificado FROM usuario WHERE email = $1',
            [email.trim().toLowerCase()]
        );

        if (existente.rowCount > 0) {
            if (existente.rows[0].email_verificado) {
                return res.status(409).json({ erro: 'Este e-mail já está cadastrado.' });
            }

            const novoHash = await bcrypt.hash(senha, 12);

            await pool.query(
                'UPDATE usuario SET nome = $1, senha_hash = $2 WHERE idusuario = $3',
                [nome.trim(), novoHash, existente.rows[0].idusuario]
            );

            await enviarConfirmacao(pool, existente.rows[0].idusuario, existente.rows[0].email, nome.trim());

            return res.status(201).json({
                mensagem: 'Enviamos um link de confirmação para o seu e-mail. Confirme para poder entrar.',
                verificacaoPendente: true
            });
        }
    } catch (erro) {
        console.error('Erro ao refazer cadastro pendente:', erro);

        return res.status(502).json({
            erro: 'Não foi possível enviar o e-mail de confirmação. Tente novamente.'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const authId = randomUUID();
        const senhaHash = await bcrypt.hash(senha, 12);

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

        await client.query(
            `INSERT INTO usuario_tag (idusuario, idtag, peso)
             SELECT $1, idtag, 0
             FROM tag`,
            [idUsuario]
        );

        // Se o e-mail não puder ser enviado, nada é salvo (a conta não fica presa sem confirmação)
        await enviarConfirmacao(client, idUsuario, usuario.rows[0].email, usuario.rows[0].nome);

        await client.query('COMMIT');

        return res.status(201).json({
            mensagem: 'Enviamos um link de confirmação para o seu e-mail. Confirme para poder entrar.',
            verificacaoPendente: true
        });

    } catch (erro) {
        await client.query('ROLLBACK');

        console.error('Erro no cadastro:', erro);

        if (/SMTP|EAUTH|ECONNECTION|ESOCKET|EENVELOPE|Invalid recipient/i.test(`${erro.code} ${erro.message}`)) {
            return res.status(502).json({
                erro: 'Não foi possível enviar o e-mail de confirmação. Verifique se o e-mail existe e tente novamente.'
            });
        }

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
        const resultado = await pool.query(
            `SELECT
                idusuario,
                authid,
                nome,
                email,
                senha_hash,
                email_verificado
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

        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha_hash
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                erro: 'E-mail ou senha incorretos.'
            });
        }

        if (!usuario.email_verificado) {
            return res.status(403).json({
                erro: 'Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada (e o spam).',
                codigo: 'EMAIL_NAO_VERIFICADO'
            });
        }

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

        res.cookie('token', token, {
            ...opcoesCookie,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            mensagem: 'Login realizado com sucesso!',
            usuario: {
                idusuario: usuario.idusuario,
                authid: usuario.authid,
                nome: usuario.nome,
                email: usuario.email
            },
            token
        });

    } catch (erro) {
        console.error('Erro no login:', erro);

        return res.status(500).json({
            erro: 'Não foi possível realizar o login.'
        });
    }
}

// Link recebido por e-mail
async function confirmarEmail(req, res) {
    const token = String(req.query.token || '');

    if (!/^[a-f0-9]{64}$/.test(token)) {
        return redirecionarConfirmacao(res, 'invalido');
    }

    try {
        const r = await pool.query(
            `UPDATE usuario
                SET email_verificado = TRUE,
                    token_verificacao_hash = NULL,
                    token_verificacao_expira = NULL
              WHERE token_verificacao_hash = $1
                AND token_verificacao_expira > NOW()
              RETURNING idusuario, authid`,   // [ALTERADO] authid necessário para o JWT
            [sha256(token)]
        );

        if (r.rowCount === 0) {
            return redirecionarConfirmacao(res, 'expirado');
        }

        const usuario = r.rows[0];   // [ALTERADO]

        // [ALTERADO] cria a sessão, igual ao loginUsuario
        const sessao = jwt.sign(
            { idusuario: usuario.idusuario, authid: usuario.authid },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // [ALTERADO] grava o cookie antes do redirecionamento para o front
        res.cookie('token', sessao, {
            ...opcoesCookie,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return redirecionarConfirmacao(res, 'ok');

    } catch (erro) {
        console.error('Erro ao confirmar e-mail:', erro);
        return redirecionarConfirmacao(res, 'erro');
    }
}

async function reenviarConfirmacao(req, res) {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const resposta = { mensagem: 'Se existir uma conta pendente para este e-mail, enviamos um novo link.' };

    if (!email) {
        return res.status(400).json({ erro: 'Informe o e-mail.' });
    }

    try {
        const r = await pool.query(
            `SELECT idusuario, nome, email FROM usuario
              WHERE email = $1 AND email_verificado = FALSE`,
            [email]
        );

        if (r.rowCount > 0) {
            const u = r.rows[0];
            await enviarConfirmacao(pool, u.idusuario, u.email, u.nome);
        }

        return res.status(200).json(resposta);

    } catch (erro) {
        console.error('Erro ao reenviar confirmação:', erro);
        return res.status(502).json({ erro: 'Não foi possível enviar o e-mail agora.' });
    }
}

function logoutUsuario(req, res) {
    res.clearCookie('token', opcoesCookie);

    return res.status(200).json({
        mensagem: 'Logout realizado com sucesso!'
    });
}

// Altera a senha: confere a senha atual antes de gravar a nova
async function alterarSenha(req, res) {
    const idUsuario = req.usuario.idusuario;
    const { senhaAtual, novaSenha } = req.body || {};

    if (!senhaAtual || !novaSenha) {
        return res.status(400).json({ erro: 'Informe a senha atual e a nova senha.' });
    }
    if (novaSenha.length < 8) {
        return res.status(400).json({ erro: 'A nova senha deve ter no mínimo 8 caracteres.' });
    }

    try {
        const usuario = await pool.query(
            'SELECT senha_hash FROM usuario WHERE idusuario = $1',
            [idUsuario]
        );

        if (usuario.rows.length === 0) {
            return res.status(404).json({ erro: 'Usuário não encontrado.' });
        }

        const senhaCorreta = await bcrypt.compare(senhaAtual, usuario.rows[0].senha_hash);
        if (!senhaCorreta) {
            return res.status(401).json({ erro: 'A senha atual está incorreta.' });
        }

        const novoHash = await bcrypt.hash(novaSenha, 12);

        await pool.query(
            'UPDATE usuario SET senha_hash = $1 WHERE idusuario = $2',
            [novoHash, idUsuario]
        );

        return res.status(200).json({ mensagem: 'Senha alterada com sucesso!' });

    } catch (erro) {
        console.error('Erro ao alterar senha:', erro);
        return res.status(500).json({ erro: 'Não foi possível alterar a senha.' });
    }
}

// Exclui a conta. Antes de apagar o usuário, remove os registros que o prendem no banco
// (interações, tags, vínculos e os projetos em que ele é dono). Tudo em uma transação.
async function excluirConta(req, res) {
    const idUsuario = req.usuario.idusuario;
    const senha = req.body?.senha;

    if (!senha) {
        return res.status(400).json({ erro: 'Informe sua senha para excluir a conta.' });
    }

    let client;
    let capasParaRemover = [];

    try {
        const usuario = await pool.query(
            'SELECT senha_hash FROM usuario WHERE idusuario = $1',
            [idUsuario]
        );

        if (usuario.rows.length === 0) {
            return res.status(404).json({ erro: 'Usuário não encontrado.' });
        }

        const senhaCorreta = await bcrypt.compare(senha, usuario.rows[0].senha_hash);
        if (!senhaCorreta) {
            return res.status(401).json({ erro: 'Senha incorreta.' });
        }

        client = await pool.connect();
        await client.query('BEGIN');

        // projetos em que o usuário é dono
        const meusProjetos = await client.query(
            `SELECT p.idprojeto, p.capa
             FROM projeto p
             JOIN donoProjeto dp ON dp.idProjeto = p.idprojeto
             WHERE dp.idUsuario = $1 AND dp.cargoProjeto = 'dono'`,
            [idUsuario]
        );

        const idsProjetos = meusProjetos.rows.map((linha) => linha.idprojeto);
        capasParaRemover = meusProjetos.rows.map((linha) => linha.capa);

        if (idsProjetos.length > 0) {
            await client.query('DELETE FROM interacoesUsuario_Projeto WHERE idProjeto = ANY($1)', [idsProjetos]);
            await client.query('DELETE FROM interacoesMod_Projeto WHERE idProjeto = ANY($1)', [idsProjetos]);
            await client.query('DELETE FROM projeto_tag WHERE idProjeto = ANY($1)', [idsProjetos]);
            await client.query('DELETE FROM links_projetos WHERE idProjeto = ANY($1)', [idsProjetos]);
            await client.query('DELETE FROM arquivos_projetos WHERE idProjeto = ANY($1)', [idsProjetos]);
            await client.query('DELETE FROM donoProjeto WHERE idProjeto = ANY($1)', [idsProjetos]);
            await client.query('DELETE FROM projeto WHERE idProjeto = ANY($1)', [idsProjetos]);
        }

        // registros que ligam o usuário a outras coisas
        await client.query('DELETE FROM interacoesUsuario_Projeto WHERE idUsuario = $1', [idUsuario]);
        await client.query('DELETE FROM interacoesMod_Projeto WHERE idAdmin = $1', [idUsuario]);
        await client.query('DELETE FROM usuario_tag WHERE idUsuario = $1', [idUsuario]);
        await client.query('DELETE FROM donoProjeto WHERE idUsuario = $1', [idUsuario]);
        await client.query('DELETE FROM usuario WHERE idUsuario = $1', [idUsuario]);

        await client.query('COMMIT');

    } catch (erro) {
        if (client) await client.query('ROLLBACK').catch(() => {});
        console.error('Erro ao excluir conta:', erro);
        return res.status(500).json({ erro: 'Não foi possível excluir a conta.' });

    } finally {
        if (client) client.release();
    }

    // depois do commit: apaga as capas dos projetos excluídos (nunca lança erro)
    for (const capa of capasParaRemover) {
        await removerPorUrl(capa);
    }

    res.clearCookie('token', opcoesCookie);

    return res.status(200).json({ mensagem: 'Conta excluída com sucesso.' });
}

module.exports = {
    cadastrarUsuario,
    checarEmail,
    confirmarEmail,
    reenviarConfirmacao,
    buscarUsuarioAutenticado,
    loginUsuario,
    logoutUsuario,
    alterarSenha,
    excluirConta
};