import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Swiper from "swiper";
import { Navigation, Pagination, Scrollbar } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import imgPerfil from "../assets/Imagens/perfil.png";
import { Heart, Eye } from "lucide-react";

function PerfilContent() {
    const [usuario, setUsuario] = useState(null);
    const [meusProjetos, setMeusProjetos] = useState([])     // ALTERADO: antes era "projetos" vindo do Projetos.json
    const [projetosCurtidos, setProjetosCurtidos] = useState([]); // NOVO: lista de curtidos vinda da API

    const swiperMeusProjetosRef = useRef(null);
    const swiperCurtidosRef = useRef(null);

    // NOVO: busca nome e foto do usuário logado
    useEffect(() => {
        fetch("http://localhost:3000/api/usuarios/me", {
            method: "GET",
            credentials: "include"
        })
            .then((res) => {
                if (!res.ok) throw new Error("Usuário não autenticado.");
                return res.json();
            })
            .then((dados) => setUsuario(dados.usuario))
            .catch((err) => console.error("Erro ao carregar usuário:", err));
    }, []);

    // ALTERADO: busca "Seus projetos" e "Curtidos" da API (antes lia /Projetos.json)
    useEffect(() => {
        fetch("http://localhost:3000/api/projetos/meus", {
            method: "GET",
            credentials: "include"
        })
            .then((res) => {
                if (!res.ok) throw new Error("Erro ao buscar seus projetos.");
                return res.json();
            })
            .then((data) => setMeusProjetos(data))
            .catch((err) => console.error("Erro ao carregar projetos:", err));

        fetch("http://localhost:3000/api/projetos/curtidos", {
            method: "GET",
            credentials: "include"
        })
            .then((res) => {
                if (!res.ok) throw new Error("Erro ao buscar projetos curtidos.");
                return res.json();
            })
            .then((data) => setProjetosCurtidos(data))
            .catch((err) => console.error("Erro ao carregar curtidos:", err));
    }, []);

    const swiperOptions = {
        modules: [Navigation, Pagination, Scrollbar],
        direction: "horizontal",
        slidesPerView: 1,
        breakpoints: {
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
        },
        pagination: {
            el: ".swiper-pagination",
            bulletClass: "numeroPagination",
            bulletActiveClass: "numero-active",
            renderBullet: (index, className) =>
                '<span class="' + className + '">' + (index + 1) + "</span>",
            clickable: true,
        },
        navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev",
        },
        scrollbar: {
            el: ".swiper-scrollbar",
        },
    };

    // ALTERADO: recria os carrosséis quando as listas mudam
    useEffect(() => {
        if (meusProjetos.length === 0 && projetosCurtidos.length === 0) return;

        if (swiperMeusProjetosRef.current) {
            swiperMeusProjetosRef.current.destroy(true, true);
        }
        if (swiperCurtidosRef.current) {
            swiperCurtidosRef.current.destroy(true, true);
        }

        swiperMeusProjetosRef.current = new Swiper("#meusProjetos", swiperOptions);
        swiperCurtidosRef.current = new Swiper("#projetosCurtidos", swiperOptions);

        return () => {
            if (swiperMeusProjetosRef.current) {
                swiperMeusProjetosRef.current.destroy(true, true);
                swiperMeusProjetosRef.current = null;
            }
            if (swiperCurtidosRef.current) {
                swiperCurtidosRef.current.destroy(true, true);
                swiperCurtidosRef.current = null;
            }
        };
    }, [meusProjetos, projetosCurtidos]); // ALTERADO: depende das duas listas

    return (
        <main>
            <section className="waves">
                <div className="wave0">
                    <div className="wave0-info">
                        {/* ALTERADO: foto do banco; se for null/vazia, usa a foto padrão */}
                        <img
                            src={usuario?.perfil || imgPerfil}
                            alt=""
                            style={{ height: "25vh", width: "auto" }}
                        />
                        {/* ALTERADO: nome vindo do banco */}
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
                <div id="meusProjetos" className="swiper">
                    <div id="meus-projetos" className="swiper-wrapper">
                        {meusProjetos.map((projeto) => (
                            <div className="swiper-slide" data-project-id={projeto.idProjeto} key={projeto.idProjeto}>
                                <div className="views-curtidas">
                                    <Link to={`/vizualizarProjeto/${projeto.idProjeto}`}>
                                        <img src={projeto.indexCapa} alt="" />
                                        <div className="info-overlay">
                                            <div className="view-item">
                                                <span><Eye className="numero-interacoes"/>{projeto.numeroVizualizacoes}</span>
                                            </div>
                                            <div className="like-item">
                                                <span><Heart className="numero-interacoes"/>{projeto.numeroCurtidas}</span>
                                            </div>
                                        </div>
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="swiper-pagination"></div>

                    <div className="swiper-button-prev"></div>
                    <div className="swiper-button-next"></div>
                </div>

                <h1 className="title">Curtidos</h1>
                <div id="projetosCurtidos" className="swiper">
                    <div id="projetos-curtidos" className="swiper-wrapper">
                        {projetosCurtidos.map((projeto) => (
                            <div className="swiper-slide" data-project-id={projeto.idProjeto} key={projeto.idProjeto}>
                                <div className="views-curtidas">
                                    <Link to={`/vizualizarProjeto/${projeto.idProjeto}`}>
                                        <img src={projeto.indexCapa} alt="" />
                                        <div className="info-overlay">
                                            <div className="view-item">
                                                <span><Eye className="numero-interacoes"/>{projeto.numeroVizualizacoes}</span>
                                            </div>
                                            <div className="like-item">
                                                <span><Heart className="numero-interacoes"/>{projeto.numeroCurtidas}</span>
                                            </div>
                                        </div>
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="swiper-pagination"></div>

                    <div className="swiper-button-prev"></div>
                    <div className="swiper-button-next"></div>
                </div>
            </section>
        </main>
    );
}

export default PerfilContent;