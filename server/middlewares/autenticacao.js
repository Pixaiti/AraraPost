const jwt = require('jsonwebtoken');

function extrairToken(req) {
    if (req.cookies?.token) {
        return req.cookies.token;
    }
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7);
    }
    return null;
}

function autenticarUsuario(req, res, next) {
    const token = extrairToken(req);

    if (!token) {
        return res.status(401).json({
            erro: 'Usuário não autenticado.'
        });
    }

    try {
        const dados = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.usuario = dados;

        next();

    } catch (erro) {
        return res.status(401).json({
            erro: 'Sessão inválida ou expirada.'
        });
    }
}

function autenticarOpcional(req, res, next) {
    const token = extrairToken(req);

    if (!token) {
        req.usuario = null;
        return next();
    }

    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    } catch (_) {
        req.usuario = null;
    }

    next();
}

module.exports = { autenticarUsuario, autenticarOpcional };