import { useState, useEffect, useRef } from "react";
import Swiper from "swiper";
import { Navigation, Pagination, Scrollbar } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import CardProjeto from "./CardProjeto";
import { useUsuario } from "../context/UsuarioContext";
import { apiFetch } from "../config/api";

const IMG_PERFIL_PADRAO = "/assets/Imagens/perfil.png";

function PerfilContent() {
    const { usuario, setUsuario } = useUsuario();
    const [meusProjetos, setMeusProjetos] = useState([]);
    const [projetosCurtidos, setProjetosCurtidos] = useState([]);

    // [NOVO] estados para editar o nome e controlar a exibição do e-mail
    const [editandoNome, setEditandoNome] = useState(false);
    const [nomeEdicao, setNomeEdicao] = useState("");
    const [salvandoNome, setSalvandoNome] = useState(false);
    const [emailPublico, setEmailPublico] = useState(false);
    const [salvandoEmail, setSalvandoEmail] = useState(false);

    const meusRef = useRef(null);
    const curtidosRef = useRef(null);

    useEffect(() => {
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
    }, []);

    // [NOVO] busca do servidor se o e-mail está liberado para exibição
    useEffect(() => {
        if (!usuario?.idusuario) return;

        apiFetch(`/api/perfil/${usuario.idusuario}`)
            .then((res) => (res.ok ? res.json() : null))
            .then((dados) => setEmailPublico(Boolean(dados?.emailPublico)))
            .catch((err) => console.error(err));
    }, [usuario?.idusuario]);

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
        }
    }

    // [NOVO] salva o novo nome (a rota usa o token, então só o dono altera)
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

    // [NOVO] liga/desliga a exibição do e-mail embaixo do nome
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

    return (
        <main>
            <section className="waves">
                <div className="wave0">
                    <div className="wave0-info">
                        <div className="perfil-foto-wrapper">
                            <img
                                src={usuario?.perfil || IMG_PERFIL_PADRAO}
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
                            <label className="perfil-foto-editar" title="Alterar foto de perfil">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 20h9" />
                                    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                </svg>
                                <input type="file" accept="image/*" hidden onChange={handleFotoChange} />
                            </label>
                        </div>

                        {/* [ALTERADO] nome agora pode ser editado */}
                        {editandoNome ? (
                            <div style={{ display: "flex", gap: "8px", alignItems: "center", justifyContent: "center", flexWrap: "wrap" }}>
                                <input
                                    type="text"
                                    value={nomeEdicao}
                                    maxLength={150}
                                    autoFocus
                                    onChange={(e) => setNomeEdicao(e.target.value)}
                                    style={{ padding: "6px 10px", fontSize: "1.2rem" }}
                                />
                                <button type="button" onClick={handleSalvarNome} disabled={salvandoNome}>
                                    {salvandoNome ? "Salvando..." : "Salvar"}
                                </button>
                                <button type="button" onClick={() => setEditandoNome(false)} disabled={salvandoNome}>
                                    Cancelar
                                </button>
                            </div>
                        ) : (
                            <h1 id="perfil-title">
                                {usuario?.nome || ""}
                                {/* [NOVO] botão de editar nome */}
                                <button
                                    type="button"
                                    title="Editar nome"
                                    onClick={() => {
                                        setNomeEdicao(usuario?.nome || "");
                                        setEditandoNome(true);
                                    }}
                                    style={{ marginLeft: "10px", background: "none", border: "none", cursor: "pointer", color: "inherit", fontSize: "0.8em" }}
                                >
                                    ✎
                                </button>
                            </h1>
                        )}

                        {/* [NOVO] e-mail embaixo do nome + botão de exibir (só o dono vê este bloco) */}
                        {usuario && (
                            <div style={{ textAlign: "center", marginTop: "8px" }}>
                                {emailPublico && usuario.email && (
                                    <p style={{ margin: "0 0 8px", color: "inherit" }}>{usuario.email}</p>
                                )}
                                <button type="button" onClick={handleToggleEmail} disabled={salvandoEmail}>
                                    {emailPublico ? "Ocultar e-mail" : "Deixar e-mail à mostra"}
                                </button>
                            </div>
                        )}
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
                <h1 className="title">Seus projetos</h1>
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

                <h1 className="title">Curtidos</h1>
                {projetosCurtidos.length === 0 ? (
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
                )}
            </section>
        </main>
    );
}

export default PerfilContent;