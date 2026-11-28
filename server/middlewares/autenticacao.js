
const jwt = require('jsonwebtoken');

function autenticarUsuario(req, res, next) {
    const token = req.cookies.token;

    // Verifica se existe um token
    if (!token) {
        return res.status(401).json({
            erro: 'Usuário não autenticado.'
        });
    }

    try {
        // Verifica a assinatura e validade do JWT
        const dados = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Disponibiliza os dados para os próximos controllers
        req.usuario = dados;

        next();

    } catch (erro) {
        return res.status(401).json({
            erro: 'Sessão inválida ou expirada.'
        });
    }
}

module.exports = { autenticarUsuario };
