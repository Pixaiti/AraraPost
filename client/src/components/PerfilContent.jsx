import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import Swiper from "swiper";
import { Navigation, Pagination, Scrollbar } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import CardProjeto from "./CardProjeto";
import EditarPerfilModal from "./EditarPerfilModal";
import { useUsuario } from "../context/UsuarioContext";
import { apiFetch } from "../config/api";

const IMG_PERFIL_PADRAO = "/assets/Imagens/perfil.png";

function PerfilContent() {
    const { usuario, setUsuario } = useUsuario();
    const { id: idParam } = useParams();

    // É o próprio perfil quando não há id na URL ou o id é o do usuário logado
    const ehMeuPerfil = !idParam || (usuario && String(usuario.idusuario) === String(idParam));

    // Dados do perfil de outra pessoa (somente leitura)
    const [outroUsuario, setOutroUsuario] = useState(null);
    const [outroNaoEncontrado, setOutroNaoEncontrado] = useState(false);
    const [meusProjetos, setMeusProjetos] = useState([]);
    const [projetosCurtidos, setProjetosCurtidos] = useState([]);
    const [editandoNome, setEditandoNome] = useState(false);
    const [nomeEdicao, setNomeEdicao] = useState("");
    const [salvandoNome, setSalvandoNome] = useState(false);
    const [emailPublico, setEmailPublico] = useState(false);
    const [salvandoEmail, setSalvandoEmail] = useState(false);
    const [modalAberto, setModalAberto] = useState(false);

    const meusRef = useRef(null);
    const curtidosRef = useRef(null);

    // Perfil de outro usuário: dados públicos + projetos públicos
    useEffect(() => {
        if (ehMeuPerfil) return;

        let cancelado = false;
        setOutroUsuario(null);
        setOutroNaoEncontrado(false);
        setMeusProjetos([]);
        setProjetosCurtidos([]);

        apiFetch(`/api/perfil/${idParam}`)
            .then((res) => {
                if (!res.ok) throw new Error("Usuário não encontrado.");
                return res.json();
            })
            .then((dados) => {
                if (!cancelado) setOutroUsuario(dados);
            })
            .catch((err) => {
                console.error(err);
                if (!cancelado) setOutroNaoEncontrado(true);
            });

        apiFetch(`/api/projetos/usuario/${idParam}`)
            .then((res) => {
                if (!res.ok) throw new Error("Erro ao buscar projetos.");
                return res.json();
            })
            .then((lista) => {
                if (!cancelado) setMeusProjetos(lista);
            })
            .catch((err) => console.error(err));

        return () => {
            cancelado = true;
        };
    }, [ehMeuPerfil, idParam]);

    useEffect(() => {
        if (!ehMeuPerfil) return;

        apiFetch("/api/projetos/meus")
            .then((res) => {
                if (!res.ok) throw new Error("Erro ao buscar seus projetos.");
                return res.json();
            })
            .then(setMeusProjetos)
            .catch((err) => console.error(err));

        apiFetch("/api/projetos/curtidos")
            .then((res) => {
                if (!res.ok) throw new Error("Erro ao buscar curtidos.");
                return res.json();
            })
            .then(setProjetosCurtidos)
            .catch((err) => console.error(err));
    }, [ehMeuPerfil]);

    // busca do servidor se o e-mail está liberado para exibição
    useEffect(() => {
        if (!ehMeuPerfil || !usuario?.idusuario) return;

        apiFetch(`/api/perfil/${usuario.idusuario}`)
            .then((res) => (res.ok ? res.json() : null))
            .then((dados) => setEmailPublico(Boolean(dados?.emailPublico)))
            .catch((err) => console.error(err));
    }, [ehMeuPerfil, usuario?.idusuario]);

    useEffect(() => {
        const criarOpcoes = (container) => ({
            modules: [Navigation, Pagination, Scrollbar],
            direction: "horizontal",
            slidesPerView: 1,
            watchOverflow: true,
            breakpoints: {
                640: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
            },
            pagination: {
                el: container.querySelector(".swiper-pagination"),
                bulletClass: "numeroPagination",
                bulletActiveClass: "numero-active",
                renderBullet: (index, className) =>
                    '<span class="' + className + '">' + (index + 1) + "</span>",
                clickable: true,
            },
            navigation: {
                nextEl: container.querySelector(".swiper-button-next"),
                prevEl: container.querySelector(".swiper-button-prev"),
            },
        });

        let swiperMeus = null;
        let swiperCurtidos = null;

        if (meusRef.current && meusProjetos.length > 0) {
            swiperMeus = new Swiper(meusRef.current, criarOpcoes(meusRef.current));
        }
        if (curtidosRef.current && projetosCurtidos.length > 0) {
            swiperCurtidos = new Swiper(curtidosRef.current, criarOpcoes(curtidosRef.current));
        }

        return () => {
            if (swiperMeus) swiperMeus.destroy(true, true);
            if (swiperCurtidos) swiperCurtidos.destroy(true, true);
        };
    }, [meusProjetos, projetosCurtidos]);

    async function handleFotoChange(e) {
        const arquivo = e.target.files?.[0];
        if (!arquivo) return;

        const formData = new FormData();
        formData.append("foto", arquivo);

        try {
            const resposta = await apiFetch("/api/perfil/foto", {
                method: "PUT",
                body: formData,
            });
            const dados = await resposta.json();
            if (!resposta.ok) throw new Error(dados.erro || "Erro ao enviar a foto.");

            const novaUrl = `${dados.perfil}?v=${Date.now()}`;
            setUsuario((atual) => ({ ...atual, perfil: novaUrl }));
            window.dispatchEvent(new CustomEvent("perfil-atualizado", { detail: novaUrl }));
        } catch (erro) {
            console.error("Erro ao trocar foto:", erro);
            alert(erro.message);
        } finally {
            e.target.value = "";
        }
    }

    async function handleSalvarNome() {
        const novoNome = nomeEdicao.trim();
        if (!novoNome) {
            alert("Digite um nome.");
            return;
        }

        setSalvandoNome(true);

        try {
            const resposta = await apiFetch("/api/perfil/nome", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nome: novoNome }),
            });
            const dados = await resposta.json();
            if (!resposta.ok) throw new Error(dados.erro || "Erro ao alterar o nome.");

            setUsuario((atual) => ({ ...atual, nome: dados.usuario.nome }));
            setEditandoNome(false);
        } catch (erro) {
            console.error("Erro ao alterar nome:", erro);
            alert(erro.message);
        } finally {
            setSalvandoNome(false);
        }
    }

    async function handleToggleEmail() {
        setSalvandoEmail(true);

        try {
            const resposta = await apiFetch("/api/perfil/email-publico", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ mostrar: !emailPublico }),
            });
            const dados = await resposta.json();
            if (!resposta.ok) throw new Error(dados.erro || "Erro ao alterar a exibição do e-mail.");

            setEmailPublico(dados.emailPublico);
        } catch (erro) {
            console.error("Erro ao alterar exibição do e-mail:", erro);
            alert(erro.message);
        } finally {
            setSalvandoEmail(false);
        }
    }

    const perfilExibido = ehMeuPerfil ? usuario : outroUsuario;

    if (!ehMeuPerfil && outroNaoEncontrado) {
        return (
            <main>
                <section className="conteudo-perfil">
                    <h1 className="title">Usuário não encontrado</h1>
                </section>
            </main>
        );
    }

    return (
        <main>
            <section className="waves">
                <div className="wave0">
                    <div className="wave0-info">
                        <div className="perfil-foto-wrapper">
                            <img
                                src={perfilExibido?.perfil || IMG_PERFIL_PADRAO}
                                alt=""
                                style={{
                                    height: "18vh",
                                    width: "18vh",
                                    borderRadius: "50%",
                                    objectFit: "cover",
                                    marginTop: "6vh",
                                    border: "#404040 solid 4px",
                                    boxSizing: "border-box",
                                }}
                            />
                            {ehMeuPerfil && (
                                <button
                                    type="button"
                                    className="perfil-foto-editar"
                                    title="Editar perfil"
                                    onClick={() => setModalAberto(true)}
                                    style={{ padding: 0 }}
                                >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M12 20h9" />
                                        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                    </svg>
                                </button>
                            )}
                        </div>

                        <div className="perfil-info">
                            {ehMeuPerfil && editandoNome ? (
                                <form
                                    className="perfil-nome-form"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        handleSalvarNome();
                                    }}
                                >
                                    <input
                                        type="text"
                                        className="perfil-nome-input"
                                        value={nomeEdicao}
                                        maxLength={150}
                                        autoFocus
                                        aria-label="Nome de usuário"
                                        onChange={(e) => setNomeEdicao(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Escape") setEditandoNome(false);
                                        }}
                                    />
                                    <div className="perfil-acoes">
                                        <button type="submit" className="perfil-btn perfil-btn-primario" disabled={salvandoNome}>
                                            {salvandoNome ? "Salvando..." : "Salvar"}
                                        </button>
                                        <button type="button" className="perfil-btn" onClick={() => setEditandoNome(false)} disabled={salvandoNome}>
                                            Cancelar
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <h1 id="perfil-title">{perfilExibido?.nome || ""}</h1>
                            )}
                            {perfilExibido?.email && (ehMeuPerfil ? emailPublico : true) && (
                                <p className="perfil-email">{perfilExibido.email}</p>
                            )}
                            {ehMeuPerfil && usuario && !editandoNome && (
                                <div className="perfil-acoes">
                                    <button
                                        type="button"
                                        className="perfil-btn"
                                        onClick={() => {
                                            setNomeEdicao(usuario.nome || "");
                                            setEditandoNome(true);
                                        }}
                                    >
                                        Alterar nome
                                    </button>
                                    <label className="perfil-btn" style={{ cursor: "pointer" }}>
                                        Alterar foto
                                        <input
                                            type="file"
                                            accept="image/*"
                                            hidden
                                            onChange={handleFotoChange}
                                        />
                                    </label>
                                    <label className="perfil-switch" title="Define se o seu e-mail aparece para outras pessoas">
                                        <input
                                            type="checkbox"
                                            role="switch"
                                            checked={emailPublico}
                                            onChange={handleToggleEmail}
                                            disabled={salvandoEmail}
                                        />
                                        <span className="perfil-switch-trilho" aria-hidden="true"></span>
                                        <span className="perfil-switch-texto">
                                            E-mail {emailPublico ? "público" : "privado"}
                                        </span>
                                    </label>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <svg className="wave1" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                    <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
                </svg>

                <svg className="wave2" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                    <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
                </svg>

                <svg className="wave3" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                    <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
                </svg>
            </section>

            <section className="conteudo-perfil">
                <h1 className="title">{ehMeuPerfil ? "Seus projetos" : `Projetos de ${perfilExibido?.nome || ""}`}</h1>
                {meusProjetos.length === 0 ? (
                    <p className="busca-aviso">Sem projetos nesta aba do site</p>
                ) : (
                    <div id="meusProjetos" className="swiper" ref={meusRef}>
                        <div className="swiper-wrapper">
                            {meusProjetos.map((projeto) => (
                                <div className="swiper-slide" key={projeto.idProjeto}>
                                    <CardProjeto projeto={projeto} />
                                </div>
                            ))}
                        </div>
                        <div className="swiper-pagination"></div>
                        <div className="swiper-button-prev"></div>
                        <div className="swiper-button-next"></div>
                    </div>
                )}

                {ehMeuPerfil && <h1 className="title">Curtidos</h1>}
                {ehMeuPerfil && (projetosCurtidos.length === 0 ? (
                    <p className="busca-aviso">Sem projetos nesta aba do site</p>
                ) : (
                    <div id="projetosCurtidos" className="swiper" ref={curtidosRef}>
                        <div className="swiper-wrapper">
                            {projetosCurtidos.map((projeto) => (
                                <div className="swiper-slide" key={projeto.idProjeto}>
                                    <CardProjeto projeto={projeto} />
                                </div>
                            ))}
                        </div>
                        <div className="swiper-pagination"></div>
                        <div className="swiper-button-prev"></div>
                        <div className="swiper-button-next"></div>
                    </div>
                ))}
            </section>

            {modalAberto && (
                <EditarPerfilModal
                    emailPublico={emailPublico}
                    onEmailPublicoChange={setEmailPublico}
                    onFechar={() => setModalAberto(false)}
                />
            )}
        </main>
    );
}

export default PerfilContent;
