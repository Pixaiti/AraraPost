const pool = require('../config/database');

// Campos padronizados para o front (com aliases em camelCase para bater com o PerfilContent.jsx)
const CAMPOS_PROJETO = `
    p.idProjeto AS "idProjeto",
    p.tipo,
    p.estagio,
    p.dataPublicacao AS "dataPublicacao",
    p.numeroVizualizacoes AS "numeroVizualizacoes",
    p.numeroCurtidas AS "numeroCurtidas",
    p.visibilidade,
    p.situacaoProjeto AS "situacaoProjeto",
    p.titulo,
    p.descricao,
    p.capa AS "indexCapa"
`;

// Cria um projeto, vincula o usuário logado como dono e salva os links (se houver)
async function criarProjeto(req, res) {
    const idUsuario = req.usuario.idusuario;
    const { tipo, estagio, visibilidade, situacaoProjeto, titulo, descricao, capa, links } = req.body;

    if (!tipo || !estagio || !titulo || !descricao) {
        return res.status(400).json({
            erro: 'Tipo, estágio, título e descrição são obrigatórios.'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const projeto = await client.query(
            `INSERT INTO projeto
                (tipo, estagio, visibilidade, situacaoProjeto, titulo, descricao, capa)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING idprojeto`,
            [
                tipo,
                estagio,
                visibilidade || 'publico',       // padrão do schema, feito no JS para ficar explícito
                situacaoProjeto || 'ativo',      // padrão do schema
                titulo.trim(),
                descricao,
                capa || null
            ]
        );

        // Postgres devolve em minúsculo: idprojeto
        const idProjeto = projeto.rows[0].idprojeto;

        // Vincula o criador como dono
        await client.query(
            `INSERT INTO donoProjeto (idUsuario, idProjeto, cargoProjeto)
             VALUES ($1, $2, 'dono')`,
            [idUsuario, idProjeto]
        );

        // Salva os links, se foram enviados
        if (Array.isArray(links)) {
            for (const link of links) {
                if (!link?.url) continue;

                await client.query(
                    `INSERT INTO links_projetos (idProjeto, titulo, url)
                     VALUES ($1, $2, $3)`,
                    [idProjeto, link.titulo || null, link.url.trim()]
                );
            }
        }

        await client.query('COMMIT');

        return res.status(201).json({
            mensagem: 'Projeto criado com sucesso!',
            idProjeto
        });

    } catch (erro) {
        await client.query('ROLLBACK');

        console.error('Erro ao criar projeto:', erro);

        // 23514 = violação de CHECK (visibilidade ou situação com valor inválido)
        if (erro.code === '23514') {
            return res.status(400).json({
                erro: 'Visibilidade ou situação do projeto inválida.'
            });
        }

        return res.status(500).json({
            erro: 'Não foi possível criar o projeto.'
        });

    } finally {
        client.release();
    }
}

// Lista os projetos do usuário logado (aba "Seus projetos")
async function listarMeusProjetos(req, res) {
    const idUsuario = req.usuario.idusuario;

    try {
        const resultado = await pool.query(
            `SELECT ${CAMPOS_PROJETO}
             FROM projeto p
             JOIN donoProjeto d ON d.idProjeto = p.idProjeto
             WHERE d.idUsuario = $1
             ORDER BY p.dataPublicacao DESC`,
            [idUsuario]
        );

        return res.status(200).json(resultado.rows);

    } catch (erro) {
        console.error('Erro ao listar meus projetos:', erro);

        return res.status(500).json({
            erro: 'Não foi possível listar os projetos.'
        });
    }
}

// Lista os projetos curtidos pelo usuário logado (aba "Curtidos")
async function listarProjetosCurtidos(req, res) {
    const idUsuario = req.usuario.idusuario;

    try {
        const resultado = await pool.query(
            `SELECT ${CAMPOS_PROJETO}
             FROM projeto p
             JOIN interacoesUsuario_Projeto i ON i.idProjeto = p.idProjeto
             WHERE i.idUsuario = $1
               AND i.curtida = TRUE
               AND p.visibilidade = 'publico'
               AND p.situacaoProjeto = 'ativo'
             ORDER BY p.dataPublicacao DESC`,
            [idUsuario]
        );

        return res.status(200).json(resultado.rows);

    } catch (erro) {
        console.error('Erro ao listar projetos curtidos:', erro);

        return res.status(500).json({
            erro: 'Não foi possível listar os projetos curtidos.'
        });
    }
}

// Busca um projeto com seus links e informa se o usuário logado curtiu
async function buscarProjeto(req, res) {
    const idUsuario = req.usuario.idusuario;
    const idProjeto = parseInt(req.params.id, 10);

    if (Number.isNaN(idProjeto)) {
        return res.status(400).json({ erro: 'ID de projeto inválido.' });
    }

    try {
        const projeto = await pool.query(
            `SELECT ${CAMPOS_PROJETO}
             FROM projeto p
             WHERE p.idProjeto = $1`,
            [idProjeto]
        );

        if (projeto.rows.length === 0) {
            return res.status(404).json({ erro: 'Projeto não encontrado.' });
        }

        const dados = projeto.rows[0];

        // Projeto privado só aparece para o dono
        const ehDono = await pool.query(
            `SELECT 1 FROM donoProjeto WHERE idUsuario = $1 AND idProjeto = $2`,
            [idUsuario, idProjeto]
        );

        if (dados.visibilidade === 'privado' && ehDono.rows.length === 0) {
            return res.status(404).json({ erro: 'Projeto não encontrado.' });
        }

        const links = await pool.query(
            `SELECT idLink AS "idLink", titulo, url
             FROM links_projetos
             WHERE idProjeto = $1`,
            [idProjeto]
        );

        const curtida = await pool.query(
            `SELECT curtida FROM interacoesUsuario_Projeto
             WHERE idUsuario = $1 AND idProjeto = $2`,
            [idUsuario, idProjeto]
        );

        return res.status(200).json({
            ...dados,
            links: links.rows,
            curtidoPeloUsuario: curtida.rows[0]?.curtida ?? false
        });

    } catch (erro) {
        console.error('Erro ao buscar projeto:', erro);

        return res.status(500).json({
            erro: 'Não foi possível buscar o projeto.'
        });
    }
}

// Curtir ou descurtir: alterna a curtida e ajusta o contador na mesma transação
async function curtirProjeto(req, res) {
    const idUsuario = req.usuario.idusuario;
    const idProjeto = parseInt(req.params.id, 10);

    if (Number.isNaN(idProjeto)) {
        return res.status(400).json({ erro: 'ID de projeto inválido.' });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Cria a interação se não existir; se já existir, inverte o valor de curtida
        const interacao = await client.query(
            `INSERT INTO interacoesUsuario_Projeto (idUsuario, idProjeto, curtida)
             VALUES ($1, $2, TRUE)
             ON CONFLICT (idUsuario, idProjeto)
             DO UPDATE SET curtida = NOT interacoesUsuario_Projeto.curtida
             RETURNING curtida`,
            [idUsuario, idProjeto]
        );

        const curtidoAgora = interacao.rows[0].curtida;

        // +1 se acabou de curtir, -1 se acabou de descurtir
        const projeto = await client.query(
            `UPDATE projeto
             SET numeroCurtidas = numeroCurtidas + $1
             WHERE idProjeto = $2
             RETURNING numeroCurtidas AS "numeroCurtidas"`,
            [curtidoAgora ? 1 : -1, idProjeto]
        );

        await client.query('COMMIT');

        return res.status(200).json({
            curtido: curtidoAgora,
            numeroCurtidas: projeto.rows[0].numeroCurtidas
        });

    } catch (erro) {
        await client.query('ROLLBACK');

        console.error('Erro ao curtir projeto:', erro);

        // 23503 = violação de chave estrangeira (projeto não existe)
        if (erro.code === '23503') {
            return res.status(404).json({ erro: 'Projeto não encontrado.' });
        }

        return res.status(500).json({
            erro: 'Não foi possível curtir o projeto.'
        });

    } finally {
        client.release();
    }
}

// Registra a visualização: conta só a primeira vez que o usuário abre o projeto
async function registrarVisualizacao(req, res) {
    const idUsuario = req.usuario.idusuario;
    const idProjeto = parseInt(req.params.id, 10);

    if (Number.isNaN(idProjeto)) {
        return res.status(400).json({ erro: 'ID de projeto inválido.' });
    }

    try {
        // Só incrementa se a interação foi criada agora ou se ainda não havia visualização.
        // Se já tinha visualizado, o DO UPDATE não retorna linha e o contador não muda.
        await pool.query(
            `WITH nova AS (
                INSERT INTO interacoesUsuario_Projeto (idUsuario, idProjeto, vizualizacao)
                VALUES ($1, $2, TRUE)
                ON CONFLICT (idUsuario, idProjeto)
                DO UPDATE SET vizualizacao = TRUE
                WHERE interacoesUsuario_Projeto.vizualizacao = FALSE
                RETURNING 1
             )
             UPDATE projeto
             SET numeroVizualizacoes = numeroVizualizacoes + 1
             WHERE idProjeto = $2
               AND EXISTS (SELECT 1 FROM nova)`,
            [idUsuario, idProjeto]
        );

        return res.status(200).json({ mensagem: 'Visualização registrada.' });

    } catch (erro) {
        console.error('Erro ao registrar visualização:', erro);

        if (erro.code === '23503') {
            return res.status(404).json({ erro: 'Projeto não encontrado.' });
        }

        return res.status(500).json({
            erro: 'Não foi possível registrar a visualização.'
        });
    }
}

module.exports = {
    criarProjeto,
    listarMeusProjetos,
    listarProjetosCurtidos,
    buscarProjeto,
    curtirProjeto,
    registrarVisualizacao
};