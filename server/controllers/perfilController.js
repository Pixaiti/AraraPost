const pool = require('../config/database');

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

module.exports = { buscarPerfil };