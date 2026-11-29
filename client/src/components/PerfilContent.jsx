import { useState, useEffect, useRef } from "react";
import Swiper from "swiper";
import { Navigation, Pagination, Scrollbar } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import CardProjeto from "./CardProjeto";
import AlterarFotoModal from "./AlterarFotoModal";

const API = "http://localhost:3000/api/projetos";
const API_USUARIO = "http://localhost:3000/api/usuarios/me";
const IMG_PERFIL_PADRAO = "/assets/Imagens/perfil.png";

function PerfilContent() {
    const [usuario, setUsuario] = useState(null);
    const [meusProjetos, setMeusProjetos] = useState([]);
    const [projetosCurtidos, setProjetosCurtidos] = useState([]);
    const [modalFotoAberto, setModalFotoAberto] = useState(false);

    const meusRef = useRef(null);
    const curtidosRef = useRef(null);

    // Busca nome/foto do usuário e as duas listas da API
    useEffect(() => {
        fetch(API_USUARIO, { credentials: "include" })
            .then((res) => {
                if (!res.ok) throw new Error("Usuário não autenticado.");
                return res.json();
            })
            .then((dados) => setUsuario(dados.usuario))
            .catch((err) => console.error("Erro ao carregar usuário:", err));

        fetch(`${API}/meus`, { credentials: "include" })
            .then((res) => {
                if (!res.ok) throw new Error("Erro ao buscar seus projetos.");
                return res.json();
            })
            .then(setMeusProjetos)
            .catch((err) => console.error(err));

        fetch(`${API}/curtidos`, { credentials: "include" })
            .then((res) => {
                if (!res.ok) throw new Error("Erro ao buscar curtidos.");
                return res.json();
            })
            .then(setProjetosCurtidos)
            .catch((err) => console.error(err));
    }, []);

    // Depois de salvar, usa a URL devolvida pelo back-end e avisa o Header
    const handleFotoAtualizada = (novaUrl) => {
        setUsuario((atual) => (atual ? { ...atual, perfil: novaUrl } : atual));
        window.dispatchEvent(new CustomEvent("perfil-atualizado", { detail: novaUrl }));
    };

    // Cria os carrosséis depois que os slides estão no DOM
    useEffect(() => {
        const criarOpcoes = (container) => ({
            modules: [Navigation, Pagination, Scrollbar],
            direction: "horizontal",
            slidesPerView: 1,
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
                        {/* Clicar na foto abre o card para alterá-la; sem foto, usa perfil.png */}
                        <button
                            type="button"
                            className="perfil-avatar-btn"
                            title="Alterar foto de perfil"
                            onClick={() => setModalFotoAberto(true)}
                            disabled={!usuario}
                        >
                            <img src={usuario?.perfil || IMG_PERFIL_PADRAO} alt="Foto de perfil" />
                        </button>
                        <h1 id="perfil-title">{usuario?.nome || ""}</h1>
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

                <h1 className="title">Curtidos</h1>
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
            </section>

            {modalFotoAberto && (
                <AlterarFotoModal
                    fotoAtual={usuario?.perfil || IMG_PERFIL_PADRAO}
                    onClose={() => setModalFotoAberto(false)}
                    onSucesso={handleFotoAtualizada}
                />
            )}
        </main>
    );
}

export default PerfilContent;