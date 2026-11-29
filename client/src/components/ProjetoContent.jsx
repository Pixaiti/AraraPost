import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Heart, Eye } from "lucide-react";
import { apiFetch } from "../config/api";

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

            <main className="main-projeto">
                <section id="projeto-info">
                    <div id="capa-projeto">
                        <img src={projeto.indexCapa || "/assets/Imagens/X.webp"} alt="" />
                    </div>

                    <section className="conteudo-projeto">
                        <ul className="titulo-tipo">
                            <li className="conteudo-lista" id="titulo"><h1>{projeto.titulo}</h1></li>
                            <li className="conteudo-lista" id="tipo"><p><b>#</b> {projeto.tipo}</p></li>
                        </ul>

                        <ul className="criador-descricao">
                            <li className="conteudo-lista" id="descricao"><b>Descrição:</b> {projeto.descricao}</li>
                        </ul>

                        <span className="tags-estagio">
                            <p id="estagio"><b>#</b> {projeto.estagio}</p>
                        </span>

                        <span className="popularidade-atualização">
                            <ul className="popularidade">
                                <li><Eye className="numero-interacoes" />{projeto.numeroVizualizacoes}</li>
                                <li>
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

                            <ul className="datas">
                                <li id="data-criacao"><b>Criado em: </b>{new Date(projeto.dataPublicacao).toLocaleDateString("pt-BR")}</li>
                            </ul>
                        </span>
                    </section>

                    <div className="div-lista-arquivos">
                        <ul className="lista-arquivos">
                            {projeto.links.map((link) => (
                                <li key={link.idLink}>
                                    <a href={link.url} target="_blank" rel="noreferrer">{link.titulo || link.url}</a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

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