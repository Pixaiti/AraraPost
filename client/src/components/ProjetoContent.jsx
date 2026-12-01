import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Heart, Eye, Link2 } from "lucide-react";
import { apiFetch } from "../config/api";

// rótulos legíveis das tags (os valores salvos no banco são as chaves)
const ROTULOS_TAGS = {
    pesquisa: "Pesquisa",
    ensino: "Ensino",
    extensao: "Extensão",
    linguaPortuguesa: "Língua Portuguesa",
    ingles: "Inglês",
    espanhol: "Espanhol",
    artes: "Artes",
    edFisica: "Ed Física",
    sociologia: "Sociologia",
    historia: "História",
    geografia: "Geografia",
    matematica: "Matemática",
    fisica: "Física",
    quimica: "Química",
    biologia: "Biologia",
};

// cores das tags, na ordem em que aparecem (inspirado no Figma)
const CORES_TAGS = ["#f47c7c", "#f3d27a", "#8ee08e", "#a9a9b8", "#7fd0ff", "#c4a7f5"];

// rótulos do tipo e do estágio
const ROTULOS_TIPOS = {
    pessoal: "Projeto Pessoal",
    corporativo: "Projeto Corporativo",
    institucional: "Projeto Institucional",
    social: "Projeto Social",
    academico: "Projeto Acadêmico",
    cultural: "Projeto Cultural",
    governamental: "Projeto Governamental",
};
const ROTULOS_ESTAGIOS = {
    Semente: "Semente",
    Broto: "Broto",
    Arvore: "Árvore",
};

const AVATAR_PADRAO = "/assets/Imagens/perfil.png";
const CAPA_PADRAO = "/assets/Imagens/X.webp";

// estilo base dos chips (tags e estágio)
const estiloChip = {
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: "8px",
    fontSize: "0.9rem",
    color: "#000",
    maxWidth: "100%",                  // [NOVO] chip não passa da coluna
    overflowWrap: "anywhere",          // [NOVO] quebra palavra longa dentro do chip
};

// [NOVO] regras de quebra de texto: hifeniza quando o navegador conhece a palavra
// e quebra no meio só se não houver ponto de hifenização
const estiloTexto = {
    overflowWrap: "anywhere",
    hyphens: "auto",
    WebkitHyphens: "auto",
    minWidth: 0,
};

function ProjetoContent() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [apagando, setApagando] = useState(false);
    const [erroApagar, setErroApagar] = useState("");
    const [projeto, setProjeto] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [curtido, setCurtido] = useState(false);
    const [numeroCurtidas, setNumeroCurtidas] = useState(0);
    const visualizacaoRegistrada = useRef(false);

    useEffect(() => {
        setCarregando(true);
        apiFetch(`/api/projetos/${id}`, {
            method: "GET"
        })
            .then((res) => {
                if (!res.ok) throw new Error("Projeto não encontrado.");
                return res.json();
            })
            .then((dados) => {
                setProjeto(dados);
                setCurtido(dados.curtidoPeloUsuario);
                setNumeroCurtidas(dados.numeroCurtidas);
                setCarregando(false);
            })
            .catch((err) => {
                console.error("Erro ao carregar projeto:", err);
                setProjeto(null);
                setCarregando(false);
            });
    }, [id]);

    useEffect(() => {
        if (!projeto || visualizacaoRegistrada.current) return;
        visualizacaoRegistrada.current = true;

        apiFetch(`/api/projetos/${id}/visualizar`, {
            method: "POST"
        }).catch((err) => console.error("Erro ao registrar visualização:", err));
    }, [projeto, id]);

    async function handleCurtir() {
        try {
            const resposta = await apiFetch(`/api/projetos/${id}/curtir`, {
                method: "POST"
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(dados.erro || "Erro ao curtir o projeto.");
            }

            setCurtido(dados.curtido);
            setNumeroCurtidas(dados.numeroCurtidas);
        } catch (erro) {
            console.error("Erro ao curtir:", erro);
        }
    }

    async function handleApagar() {
        if (!window.confirm("Tem certeza que deseja apagar este projeto? Essa ação não pode ser desfeita.")) {
            return;
        }

        setApagando(true);
        setErroApagar("");

        try {
            const resposta = await apiFetch(`/api/projetos/${id}`, {
                method: "DELETE"
            });

            const dados = await resposta.json().catch(() => ({}));

            if (!resposta.ok) {
                throw new Error(dados.erro || `Erro ${resposta.status} ao apagar o projeto.`);
            }

            navigate("/perfil");
        } catch (erro) {
            setErroApagar(erro.message);
            console.error("Erro ao apagar projeto:", erro);
        } finally {
            setApagando(false);
        }
    }

    if (carregando) {
        return null;
    }

    if (!projeto) {
        return (
            <main className="main-projeto">
                <p>Projeto não encontrado.</p>
            </main>
        );
    }

    const tags = projeto.tags || [];
    const links = projeto.links || [];
    const rotuloTipo = ROTULOS_TIPOS[projeto.tipo] || projeto.tipo;
    const rotuloEstagio = ROTULOS_ESTAGIOS[projeto.estagio] || projeto.estagio;

    return (
        <>
            <div className="wave0-explorar"></div>

            <section className="waves-projeto">
                <svg className="wave1-explorar" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                    <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
                </svg>

                <svg className="wave2-explorar" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                    <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
                </svg>

                <svg className="wave3-explorar" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                    <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
                </svg>
            </section>

            <main
                className="main-projeto"
                style={{ maxWidth: "1200px", marginTop: "30vh", marginLeft: "auto", marginRight: "auto", padding: "0 24px 48px" }}
            >
                <section
                    id="projeto-info"
                    style={{
                        width: "100%",
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
                        gap: "48px",
                        alignItems: "start",
                    }}
                >
                    <div
                        id="capa-projeto"
                        style={{
                            width: "100%",
                            height: "auto",
                            border: "1px solid #d0d0d0",
                            borderRadius: "16px",
                            overflow: "hidden",
                            background: "#fff",
                            aspectRatio: "4 / 3",
                        }}
                    >
                        <img
                            src={projeto.indexCapa || CAPA_PADRAO}
                            alt={projeto.titulo}
                            style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
                        />
                    </div>

                    {/* [ALTERADO] maxWidth: 480px limita o bloco de texto à largura do wireframe; lang="pt-BR" habilita a hifenização */}
                    <section
                        className="conteudo-projeto"
                        lang="pt-BR"
                        style={{
                            width: "100%",
                            maxWidth: "480px",
                            height: "auto",
                            marginLeft: 0,
                            display: "flex",
                            flexDirection: "column",
                            gap: "16px",
                            minWidth: 0,
                        }}
                    >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px", minWidth: 0 }}>
                            {/* [ALTERADO] título com quebra e hifenização */}
                            <h1 style={{ ...estiloTexto, margin: 0, fontSize: "2rem", lineHeight: 1.2, flex: 1 }}>{projeto.titulo}</h1>
                            {/* [ALTERADO] tipo pode quebrar em vez de estourar a linha */}
                            <span style={{ ...estiloTexto, fontSize: "0.95rem", paddingTop: "8px", textAlign: "right", maxWidth: "45%" }}># {rotuloTipo}</span>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.95rem", minWidth: 0 }}>
                            <img
                                src={projeto.autorPerfil || AVATAR_PADRAO}
                                alt=""
                                style={{ width: "24px", height: "24px", borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
                            />
                            <span style={estiloTexto}>
                    Por:{" "}
                    {projeto.autorId ? (
                        <Link
                            to={`/perfil/${projeto.autorId}`}
                            style={{ color: "inherit", fontWeight: 600, textDecoration: "underline" }}
                        >
                            {projeto.autor || "Desconhecido"}
                        </Link>
                    ) : (
                        projeto.autor || "Desconhecido"
                    )}
                </span>
                        </div>

                        {/* [ALTERADO] descrição com quebra e hifenização */}
                        <p style={{ ...estiloTexto, margin: 0, lineHeight: 1.6 }}>
                            <b>Descrição:</b> {projeto.descricao}
                        </p>

                        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", minWidth: 0 }}>
                            {tags.map((nomeTag, index) => (
                                <span
                                    key={nomeTag}
                                    style={{ ...estiloChip, background: CORES_TAGS[index % CORES_TAGS.length] }}
                                >
                                    {ROTULOS_TAGS[nomeTag] || nomeTag}
                                </span>
                            ))}
                            <span style={{ ...estiloChip, background: "#8cf58c", marginLeft: "auto" }}>
                                {rotuloEstagio}
                            </span>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.9rem", flexWrap: "wrap", gap: "8px" }}>
                            <ul style={{ display: "flex", gap: "16px", listStyle: "none", margin: 0, padding: 0, alignItems: "center" }}>
                                <li style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                    <Eye className="numero-interacoes" />{projeto.numeroVizualizacoes}
                                </li>
                                <li style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                    <button
                                        type="button"
                                        onClick={handleCurtir}
                                        style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
                                    >
                                        <Heart
                                            className="numero-interacoes"
                                            fill={curtido ? "currentColor" : "none"}
                                        />
                                    </button>
                                    {numeroCurtidas}
                                </li>
                            </ul>

                            <span id="data-criacao">
                                <b>Criado em: </b>{new Date(projeto.dataPublicacao).toLocaleDateString("pt-BR")}
                            </span>
                        </div>
                    </section>
                </section>

                {links.length > 0 && (
                    <div className="div-lista-arquivos" style={{ marginTop: "40px" }}>
                        <ul
                            className="lista-arquivos"
                            style={{ display: "flex", flexWrap: "wrap", gap: "24px", listStyle: "none", padding: 0, margin: 0 }}
                        >
                            {links.map((link) => (
                                <li key={link.idLink} style={{ width: "120px", textAlign: "center" }}>
                                    <a
                                        href={link.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        title={link.url}
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            width: "120px",
                                            height: "120px",
                                            borderRadius: "12px",
                                            background: "#9adfff",
                                            color: "#333",
                                        }}
                                    >
                                        <Link2 size={44} />
                                    </a>
                                    <span style={{ display: "block", marginTop: "8px", fontSize: "0.85rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                        {link.titulo || link.url}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {projeto.podeApagar && (
                    <div className="apagar-projeto">
                        <button
                            type="button"
                            className="btn-apagar-projeto"
                            onClick={handleApagar}
                            disabled={apagando}
                        >
                            {apagando ? "Apagando..." : "Apagar projeto"}
                        </button>
                        {erroApagar && <p className="apagar-projeto-erro">{erroApagar}</p>}
                    </div>
                )}
            </main>
        </>
    );
}

export default ProjetoContent;
