import { useState, useEffect, useRef } from "react";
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
    const { usuario } = useUsuario();
    const [meusProjetos, setMeusProjetos] = useState([]);
    const [projetosCurtidos, setProjetosCurtidos] = useState([]);
    const [emailPublico, setEmailPublico] = useState(false);
    const [modalAberto, setModalAberto] = useState(false);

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

    // busca do servidor se o e-mail está liberado para exibição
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
                            {/* [ALTERADO] removido background/border inline: eles sobrescreviam o estilo de .perfil-foto-editar
                                do App.css (fundo preto e borda azul). Agora o botão usa só a classe. */}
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
                        </div>

                        <h1 id="perfil-title">{usuario?.nome || ""}</h1>

                        {emailPublico && usuario?.email && (
                            <p style={{ margin: "8px 0 0", color: "inherit" }}>{usuario.email}</p>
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