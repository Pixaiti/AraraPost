const pool = require('../config/database');
const { enviarImagem, removerPorChave, removerPorUrl } = require('../services/storage');

// Campos padronizados para o front (aliases em camelCase)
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
    p.capa AS "indexCapa",
    (SELECT u.nome
       FROM donoProjeto d
       JOIN usuario u ON u.idUsuario = d.idUsuario
      WHERE d.idProjeto = p.idProjeto
      LIMIT 1) AS "autor",
    (SELECT u.perfil
       FROM donoProjeto d
       JOIN usuario u ON u.idUsuario = d.idUsuario
      WHERE d.idProjeto = p.idProjeto
      LIMIT 1) AS "autorPerfil",
    (SELECT COALESCE(array_agg(t.nomeTag ORDER BY t.nomeTag), '{}')
       FROM projeto_tag pt
       JOIN tag t ON t.idTag = pt.idTag
      WHERE pt.idProjeto = p.idProjeto) AS "tags"
`;

// Projetos visíveis nas listagens públicas
const FILTRO_VISIVEL = `p.visibilidade = 'publico' AND p.situacaoProjeto = 'ativo'`;

const TIPOS_VALIDOS = [
    'pessoal', 'corporativo', 'institucional', 'social',
    'academico', 'cultural', 'governamental'
];
const ESTAGIOS_VALIDOS = ['Semente', 'Broto', 'Arvore'];
const CAPA_PADRAO = '/assets/Imagens/X.webp';
const MAX_TAGS = 5;
const MIN_TAGS = 1;

// Peso ganho pelo usuário ao curtir um projeto.
// Cada tag do projeto dá PESO_TAG_PRINCIPAL; tags relacionadas (valor 5 na matriz) dão PESO_TAG_RELACIONADA,
// exceto as que já são tags do projeto (essas ficam com PESO_TAG_PRINCIPAL).
const PESO_TAG_PRINCIPAL = 10;
const PESO_TAG_RELACIONADA = 5;
const PESO_MAXIMO = 99.9;

// Matriz de relações entre tags (nomes do formulário)
const MATRIZ_PESOS = {
    pesquisa:         { pesquisa: 10, ensino: 0, extensao: 0, linguaPortuguesa: 0, ingles: 0, espanhol: 0, artes: 0, edFisica: 0, sociologia: 0, historia: 0, geografia: 0, matematica: 0, fisica: 0, quimica: 0, biologia: 0 },
    ensino:           { pesquisa: 0, ensino: 10, extensao: 0, linguaPortuguesa: 0, ingles: 0, espanhol: 0, artes: 0, edFisica: 0, sociologia: 0, historia: 0, geografia: 0, matematica: 0, fisica: 0, quimica: 0, biologia: 0 },
    extensao:         { pesquisa: 0, ensino: 0, extensao: 10, linguaPortuguesa: 0, ingles: 0, espanhol: 0, artes: 0, edFisica: 0, sociologia: 0, historia: 0, geografia: 0, matematica: 0, fisica: 0, quimica: 0, biologia: 0 },
    linguaPortuguesa: { pesquisa: 0, ensino: 0, extensao: 0, linguaPortuguesa: 10, ingles: 5, espanhol: 5, artes: 5, edFisica: 5, sociologia: 0, historia: 0, geografia: 0, matematica: 0, fisica: 0, quimica: 0, biologia: 0 },
    ingles:           { pesquisa: 0, ensino: 0, extensao: 0, linguaPortuguesa: 5, ingles: 10, espanhol: 5, artes: 5, edFisica: 5, sociologia: 0, historia: 0, geografia: 0, matematica: 0, fisica: 0, quimica: 0, biologia: 0 },
    espanhol:         { pesquisa: 0, ensino: 0, extensao: 0, linguaPortuguesa: 5, ingles: 5, espanhol: 10, artes: 5, edFisica: 5, sociologia: 0, historia: 0, geografia: 0, matematica: 0, fisica: 0, quimica: 0, biologia: 0 },
    artes:            { pesquisa: 0, ensino: 0, extensao: 0, linguaPortuguesa: 5, ingles: 5, espanhol: 5, artes: 10, edFisica: 5, sociologia: 0, historia: 0, geografia: 0, matematica: 0, fisica: 0, quimica: 0, biologia: 0 },
    edFisica:         { pesquisa: 0, ensino: 0, extensao: 0, linguaPortuguesa: 5, ingles: 5, espanhol: 5, artes: 5, edFisica: 10, sociologia: 0, historia: 0, geografia: 0, matematica: 0, fisica: 0, quimica: 0, biologia: 0 },
    sociologia:       { pesquisa: 0, ensino: 0, extensao: 0, linguaPortuguesa: 0, ingles: 0, espanhol: 0, artes: 0, edFisica: 0, sociologia: 10, historia: 5, geografia: 5, matematica: 0, fisica: 0, quimica: 0, biologia: 0 },
    historia:         { pesquisa: 0, ensino: 0, extensao: 0, linguaPortuguesa: 0, ingles: 0, espanhol: 0, artes: 0, edFisica: 0, sociologia: 5, historia: 10, geografia: 5, matematica: 0, fisica: 0, quimica: 0, biologia: 0 },
    geografia:        { pesquisa: 0, ensino: 0, extensao: 0, linguaPortuguesa: 0, ingles: 0, espanhol: 0, artes: 0, edFisica: 0, sociologia: 5, historia: 5, geografia: 10, matematica: 0, fisica: 0, quimica: 0, biologia: 0 },
    matematica:       { pesquisa: 0, ensino: 0, extensao: 0, linguaPortuguesa: 0, ingles: 0, espanhol: 0, artes: 0, edFisica: 0, sociologia: 0, historia: 0, geografia: 0, matematica: 10, fisica: 5, quimica: 5, biologia: 5 },
    fisica:           { pesquisa: 0, ensino: 0, extensao: 0, linguaPortuguesa: 0, ingles: 0, espanhol: 0, artes: 0, edFisica: 0, sociologia: 0, historia: 0, geografia: 0, matematica: 5, fisica: 10, quimica: 5, biologia: 5 },
    quimica:          { pesquisa: 0, ensino: 0, extensao: 0, linguaPortuguesa: 0, ingles: 0, espanhol: 0, artes: 0, edFisica: 0, sociologia: 0, historia: 0, geografia: 0, matematica: 5, fisica: 5, quimica: 10, biologia: 5 },
    biologia:         { pesquisa: 0, ensino: 0, extensao: 0, linguaPortuguesa: 0, ingles: 0, espanhol: 0, artes: 0, edFisica: 0, sociologia: 0, historia: 0, geografia: 0, matematica: 5, fisica: 5, quimica: 5, biologia: 10 },
};

// Dado as tags do projeto, devolve o ganho de cada tag para o usuário.
// Tag do projeto: 10. Tag relacionada (valor 5 na matriz de uma tag do projeto): 5, exceto se já é do projeto.
function calcularGanhoTags(tagsDoProjeto) {
    const ganhos = new Map();

    for (const tag of tagsDoProjeto) {
        ganhos.set(tag, PESO_TAG_PRINCIPAL);
    }

    for (const tag of tagsDoProjeto) {
        const linha = MATRIZ_PESOS[tag] || {};
        for (const [relacionada, valor] of Object.entries(linha)) {
            if (valor === 5 && !ganhos.has(relacionada)) {
                ganhos.set(relacionada, PESO_TAG_RELACIONADA);
            }
        }
    }

    return ganhos;
}

// Em multipart/form-data (envio com imagem) listas chegam como texto JSON; em JSON puro chegam como array
function lerLista(valor) {
    if (Array.isArray(valor)) return valor;
    if (typeof valor !== 'string') return undefined;

    try {
        const convertido = JSON.parse(valor);
        return Array.isArray(convertido) ? convertido : undefined;
    } catch (_) {
        return undefined;
    }
}

// Cria um projeto, vincula o usuário logado como dono, grava tags e links
async function criarProjeto(req, res) {
    const idUsuario = req.usuario.idusuario;

    // Confirma que o usuário do token ainda existe
    const usuarioExiste = await pool.query(
        'SELECT 1 FROM usuario WHERE idUsuario = $1',
        [idUsuario]
    );
    if (usuarioExiste.rows.length === 0) {
        return res.status(401).json({ erro: 'Sessão inválida. Faça login novamente.' });
    }

    const corpo = req.body || {};
    const { tipo, estagio, titulo, descricao } = corpo;
    const tags = lerLista(corpo.tags);
    const links = lerLista(corpo.links);
    // A capa vem como arquivo (campo "capa" do multipart). Nunca aceitamos uma URL escolhida pelo cliente.
    const arquivoCapa = req.file;

    if (!titulo || !titulo.trim()) {
        return res.status(400).json({ erro: 'O título é obrigatório.' });
    }
    if (!descricao || !descricao.trim()) {
        return res.status(400).json({ erro: 'A descrição é obrigatória.' });
    }
    if (!TIPOS_VALIDOS.includes(tipo)) {
        return res.status(400).json({ erro: 'Tipo de projeto inválido.' });
    }
    if (!ESTAGIOS_VALIDOS.includes(estagio)) {
        return res.status(400).json({ erro: 'Estágio do projeto inválido.' });
    }

    if (!Array.isArray(tags)) {
        return res.status(400).json({ erro: 'Escolha pelo menos uma tag.' });
    }
    const tagsUnicas = [...new Set(tags.map((t) => String(t).trim()).filter(Boolean))];
    if (tagsUnicas.length < MIN_TAGS) {
        return res.status(400).json({ erro: 'Escolha pelo menos uma tag.' });
    }
    if (tagsUnicas.length > MAX_TAGS) {
        return res.status(400).json({ erro: `Um projeto pode ter no máximo ${MAX_TAGS} tags.` });
    }

    // Envia a capa ao bucket e cria a URL. Sem arquivo, usa a capa padrão (X.webp).
    let capaEnviada = null;
    if (arquivoCapa) {
        try {
            capaEnviada = await enviarImagem(arquivoCapa.buffer, 'capas');
        } catch (erro) {
            if (erro.codigo === 'IMAGEM_INVALIDA') {
                return res.status(400).json({ erro: erro.message });
            }

            console.error('Erro ao enviar capa ao bucket:', erro);
            return res.status(500).json({ erro: 'Não foi possível enviar a imagem de capa.' });
        }
    }

    let client;

    try {
        client = await pool.connect();
        await client.query('BEGIN');

        const projeto = await client.query(
            `INSERT INTO projeto (tipo, estagio, titulo, descricao, capa)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING idprojeto`,
            [
                tipo,
                estagio,
                titulo.trim(),
                descricao.trim(),
                capaEnviada ? capaEnviada.url : CAPA_PADRAO
            ]
        );

        const idProjeto = projeto.rows[0].idprojeto;

        await client.query(
            `INSERT INTO donoProjeto (idUsuario, idProjeto, cargoProjeto)
             VALUES ($1, $2, 'dono')`,
            [idUsuario, idProjeto]
        );

        for (const nomeTag of tagsUnicas) {
            const tag = await client.query(
                `INSERT INTO tag (nomeTag) VALUES ($1)
                 ON CONFLICT (nomeTag) DO UPDATE SET nomeTag = EXCLUDED.nomeTag
                 RETURNING idtag`,
                [nomeTag]
            );

            await client.query(
                `INSERT INTO projeto_tag (idProjeto, idTag) VALUES ($1, $2)
                 ON CONFLICT DO NOTHING`,
                [idProjeto, tag.rows[0].idtag]
            );
        }

        if (Array.isArray(links)) {
            for (const link of links) {
                if (!link?.url || !link.url.trim()) continue;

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
        if (client) await client.query('ROLLBACK').catch(() => {});
        console.error('Erro ao criar projeto:', erro);

        // não deixa a capa órfã no bucket se o banco falhou
        if (capaEnviada) await removerPorChave(capaEnviada.chave).catch(() => {});

        return res.status(500).json({
            erro: 'Não foi possível criar o projeto.'
        });

    } finally {
        if (client) client.release();
    }
}

// Aba "Seus projetos"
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

// Aba "Curtidos"
async function listarProjetosCurtidos(req, res) {
    const idUsuario = req.usuario.idusuario;

    try {
        const resultado = await pool.query(
            `SELECT ${CAMPOS_PROJETO}
             FROM projeto p
             JOIN interacoesUsuario_Projeto i ON i.idProjeto = p.idProjeto
             WHERE i.idUsuario = $1
               AND i.curtida = TRUE
               AND ${FILTRO_VISIVEL}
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

// Aba "Em Destaque": mais curtidos
async function listarDestaque(req, res) {
    try {
        const r = await pool.query(
            `SELECT ${CAMPOS_PROJETO} FROM projeto p
             WHERE ${FILTRO_VISIVEL}
             ORDER BY p.numeroCurtidas DESC, p.dataPublicacao DESC
             LIMIT 10`
        );
        return res.status(200).json(r.rows);
    } catch (erro) {
        console.error('Erro em destaque:', erro);
        return res.status(500).json({ erro: 'Não foi possível listar os destaques.' });
    }
}

// Aba "Popular": mais visualizados
async function listarPopular(req, res) {
    try {
        const r = await pool.query(
            `SELECT ${CAMPOS_PROJETO} FROM projeto p
             WHERE ${FILTRO_VISIVEL}
             ORDER BY p.numeroVizualizacoes DESC, p.dataPublicacao DESC
             LIMIT 10`
        );
        return res.status(200).json(r.rows);
    } catch (erro) {
        console.error('Erro em popular:', erro);
        return res.status(500).json({ erro: 'Não foi possível listar os populares.' });
    }
}

// Aba "Recente": mais novos primeiro
async function listarRecentes(req, res) {
    try {
        const r = await pool.query(
            `SELECT ${CAMPOS_PROJETO} FROM projeto p
             WHERE ${FILTRO_VISIVEL}
             ORDER BY p.dataPublicacao DESC
             LIMIT 10`
        );
        return res.status(200).json(r.rows);
    } catch (erro) {
        console.error('Erro em recentes:', erro);
        return res.status(500).json({ erro: 'Não foi possível listar os recentes.' });
    }
}

// Remove acentos e põe em minúsculas, para "Biologia" casar com "biologia", "educação" com "educacao" etc.
function normalizarTexto(texto) {
    return String(texto).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

// Mesma normalização, mas feita pelo Postgres sobre uma coluna
function normalizarColuna(coluna) {
    return `translate(lower(${coluna}), 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn')`;
}

// Pesquisa: GET /api/projetos/busca?q=texto
// Procura cada palavra no título, tags, autor, tipo e descrição; ordena por relevância
async function buscarProjetos(req, res) {
    const consulta = String(req.query.q ?? '').trim().slice(0, 100);

    const termos = [...new Set(normalizarTexto(consulta).split(/\s+/).filter(Boolean))].slice(0, 6);

    if (termos.length === 0) {
        return res.status(200).json([]);
    }

    // Escapa \, % e _ para o texto digitado nunca virar curinga do LIKE
    const padroes = termos.map((t) => `%${t.replace(/[\\%_]/g, '\\$&')}%`);

    // Pontuação de cada palavra: título 3, tag 2, autor 2, tipo 1, descrição 1
    const pontuacao = padroes.map((_, i) => {
        const p = `$${i + 1}`;
        return `
            (CASE WHEN ${normalizarColuna('p.titulo')} LIKE ${p} THEN 3 ELSE 0 END)
          + (CASE WHEN EXISTS (
                SELECT 1 FROM projeto_tag pt JOIN tag t ON t.idTag = pt.idTag
                WHERE pt.idProjeto = p.idProjeto AND ${normalizarColuna('t.nomeTag')} LIKE ${p}
            ) THEN 2 ELSE 0 END)
          + (CASE WHEN EXISTS (
                SELECT 1 FROM donoProjeto d JOIN usuario u ON u.idUsuario = d.idUsuario
                WHERE d.idProjeto = p.idProjeto AND ${normalizarColuna('u.nome')} LIKE ${p}
            ) THEN 2 ELSE 0 END)
          + (CASE WHEN ${normalizarColuna('p.tipo')} LIKE ${p} THEN 1 ELSE 0 END)
          + (CASE WHEN ${normalizarColuna('p.descricao')} LIKE ${p} THEN 1 ELSE 0 END)`;
    }).join(' + ');

    try {
        const r = await pool.query(
            `SELECT * FROM (
                SELECT ${CAMPOS_PROJETO}, (${pontuacao}) AS "pontuacao"
                FROM projeto p
                WHERE ${FILTRO_VISIVEL}
             ) r
             WHERE r."pontuacao" > 0
             ORDER BY r."pontuacao" DESC, r."numeroCurtidas" DESC, r."dataPublicacao" DESC
             LIMIT 30`,
            padroes
        );
        return res.status(200).json(r.rows);
    } catch (erro) {
        console.error('Erro na pesquisa:', erro);
        return res.status(500).json({ erro: 'Não foi possível pesquisar os projetos.' });
    }
}

// Aba "Recomendados": pontua pelas tags com peso do usuário (usuario_tag)
// e exclui projetos que o próprio usuário criou
async function listarRecomendados(req, res) {
    const idUsuario = req.usuario.idusuario;

    try {
        const r = await pool.query(
            `SELECT ${CAMPOS_PROJETO},
                    COALESCE((
                        SELECT SUM(ut.peso)
                        FROM projeto_tag pt
                        JOIN usuario_tag ut ON ut.idTag = pt.idTag AND ut.idUsuario = $1
                        WHERE pt.idProjeto = p.idProjeto
                    ), 0) AS "pontuacao"
             FROM projeto p
             WHERE ${FILTRO_VISIVEL}
               AND p.idProjeto NOT IN (
                    SELECT idProjeto FROM donoProjeto WHERE idUsuario = $1
               )
             ORDER BY "pontuacao" DESC, RANDOM()
             LIMIT 10`,
            [idUsuario]
        );
        return res.status(200).json(r.rows);
    } catch (erro) {
        console.error('Erro em recomendados:', erro);
        return res.status(500).json({ erro: 'Não foi possível listar os recomendados.' });
    }
}

// Detalhe de um projeto, com links e se o usuário logado curtiu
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
            `SELECT cargoProjeto AS "cargoProjeto" FROM donoProjeto WHERE idUsuario = $1 AND idProjeto = $2`,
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
            curtidoPeloUsuario: curtida.rows[0]?.curtida ?? false,
            // o front só mostra o botão "Apagar" para o dono (o back-end confere de novo ao apagar)
            podeApagar: ehDono.rows.some((linha) => linha.cargoProjeto === 'dono')
        });

    } catch (erro) {
        console.error('Erro ao buscar projeto:', erro);

        return res.status(500).json({
            erro: 'Não foi possível buscar o projeto.'
        });
    }
}

// Apaga o projeto e tudo que depende dele. SOMENTE o dono do projeto pode apagar.
async function apagarProjeto(req, res) {
    const idUsuario = req.usuario.idusuario;
    const idProjeto = parseInt(req.params.id, 10);

    if (Number.isNaN(idProjeto)) {
        return res.status(400).json({ erro: 'ID de projeto inválido.' });
    }

    let client;
    let capa = null;

    try {
        client = await pool.connect();
        await client.query('BEGIN');

        // Trava a linha do projeto enquanto confere o dono e apaga
        const projeto = await client.query(
            `SELECT capa, visibilidade FROM projeto WHERE idProjeto = $1 FOR UPDATE`,
            [idProjeto]
        );

        if (projeto.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ erro: 'Projeto não encontrado.' });
        }

        const dono = await client.query(
            `SELECT 1 FROM donoProjeto
             WHERE idUsuario = $1 AND idProjeto = $2 AND cargoProjeto = 'dono'`,
            [idUsuario, idProjeto]
        );

        if (dono.rows.length === 0) {
            await client.query('ROLLBACK');

            // projeto privado não revela que existe para quem não é dono
            if (projeto.rows[0].visibilidade === 'privado') {
                return res.status(404).json({ erro: 'Projeto não encontrado.' });
            }
            return res.status(403).json({ erro: 'Apenas o dono do projeto pode apagá-lo.' });
        }

        capa = projeto.rows[0].capa;

        // Tabelas que apontam para o projeto, antes do projeto em si
        await client.query('DELETE FROM interacoesMod_Projeto WHERE idProjeto = $1', [idProjeto]);
        await client.query('DELETE FROM interacoesUsuario_Projeto WHERE idProjeto = $1', [idProjeto]);
        await client.query('DELETE FROM links_projetos WHERE idProjeto = $1', [idProjeto]);
        await client.query('DELETE FROM arquivos_projetos WHERE idProjeto = $1', [idProjeto]);
        await client.query('DELETE FROM projeto_tag WHERE idProjeto = $1', [idProjeto]);
        await client.query('DELETE FROM donoProjeto WHERE idProjeto = $1', [idProjeto]);
        await client.query('DELETE FROM projeto WHERE idProjeto = $1', [idProjeto]);

        await client.query('COMMIT');

    } catch (erro) {
        if (client) await client.query('ROLLBACK').catch(() => {});
        console.error('Erro ao apagar projeto:', erro);

        return res.status(500).json({
            erro: 'Não foi possível apagar o projeto.'
        });

    } finally {
        if (client) client.release();
    }

    // Só depois de apagar do banco: remove a capa do bucket (se for uma imagem enviada por nós)
    await removerPorUrl(capa);

    return res.status(200).json({ mensagem: 'Projeto apagado com sucesso.' });
}

// Curtir ou descurtir: alterna a curtida, ajusta o contador e o peso das tags do usuário
// Curtir ou descurtir: alterna a curtida, ajusta o contador e o peso das tags do usuário
async function curtirProjeto(req, res) {
    const idUsuario = req.usuario.idusuario;
    const idProjeto = parseInt(req.params.id, 10);

    if (Number.isNaN(idProjeto)) {
        return res.status(400).json({ erro: 'ID de projeto inválido.' });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const interacao = await client.query(
            `INSERT INTO interacoesUsuario_Projeto (idUsuario, idProjeto, curtida)
             VALUES ($1, $2, TRUE)
             ON CONFLICT (idUsuario, idProjeto)
             DO UPDATE SET curtida = NOT interacoesUsuario_Projeto.curtida
             RETURNING curtida`,
            [idUsuario, idProjeto]
        );

        const curtidoAgora = interacao.rows[0].curtida;

        const projeto = await client.query(
            `UPDATE projeto
             SET numeroCurtidas = numeroCurtidas + $1
             WHERE idProjeto = $2
             RETURNING numeroCurtidas AS "numeroCurtidas"`,
            [curtidoAgora ? 1 : -1, idProjeto]
        );

        // Alias entre aspas: sem elas o Postgres devolve "nometag" em minúsculo
        const tagsRes = await client.query(
            `SELECT t.nomeTag AS "nomeTag"
             FROM projeto_tag pt
             JOIN tag t ON t.idTag = pt.idTag
             WHERE pt.idProjeto = $1`,
            [idProjeto]
        );

        const ganhos = calcularGanhoTags(tagsRes.rows.map((r) => r.nomeTag));

        for (const [nomeTag, ganho] of ganhos) {
            if (curtidoAgora) {
                await client.query(
                    `INSERT INTO usuario_tag (idUsuario, idTag, peso)
                     SELECT $1::integer, t.idTag, LEAST($3::numeric, $4::numeric)
                     FROM tag t
                     WHERE t.nomeTag = $2::varchar
                     ON CONFLICT (idUsuario, idTag)
                     DO UPDATE SET peso = LEAST(usuario_tag.peso + $3::numeric, $4::numeric)`,
                    [idUsuario, nomeTag, ganho, PESO_MAXIMO]
                );
            } else {
                await client.query(
                    `UPDATE usuario_tag ut
                     SET peso = GREATEST(ut.peso - $3::numeric, 0)
                     FROM tag t
                     WHERE t.nomeTag = $2::varchar
                       AND ut.idTag = t.idTag
                       AND ut.idUsuario = $1::integer`,
                    [idUsuario, nomeTag, ganho]
                );
            }
        }

        await client.query('COMMIT');

        return res.status(200).json({
            curtido: curtidoAgora,
            numeroCurtidas: projeto.rows[0].numeroCurtidas
        });

    } catch (erro) {
        await client.query('ROLLBACK').catch(() => {});

        console.error('Erro ao curtir projeto:', erro);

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
    listarDestaque,
    listarPopular,
    listarRecentes,
    listarRecomendados,
    buscarProjetos,
    buscarProjeto,
    apagarProjeto,
    curtirProjeto,
    registrarVisualizacao
};