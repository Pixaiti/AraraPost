import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Swiper from "swiper";
import { Navigation, Pagination, Scrollbar } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import CardProjeto from "./CardProjeto";

const API = "http://localhost:3000/api/projetos";

function ExplorarContent() {
    const [popular, setPopular] = useState([]); // NOVO: vem da API
    const [recente, setRecente] = useState([]); // NOVO: vem da API

    const swiperPopularRef = useRef(null);
    const swiperRecenteRef = useRef(null);

    // ALTERADO: busca as duas listas na API (antes lia Projetos.json)
    useEffect(() => {
        const buscar = (rota, setLista) =>
            fetch(`${API}/${rota}`, { credentials: "include" })
                .then((res) => {
                    if (!res.ok) throw new Error(`Erro em ${rota}`);
                    return res.json();
                })
                .then(setLista)
                .catch((err) => console.error(err));

        buscar("popular", setPopular);
        buscar("recentes", setRecente);
    }, []);

    const createSwiperOptions = (containerId) => ({
        modules: [Navigation, Pagination, Scrollbar],
        direction: "horizontal",
        slidesPerView: 1,
        breakpoints: {
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
        },
        pagination: {
            el: `#${containerId} .swiper-pagination`,
            bulletClass: "numeroPagination",
            bulletActiveClass: "numero-active",
            renderBullet: (index, className) =>
                '<span class="' + className + '">' + (index + 1) + "</span>",
            clickable: true,
        },
        navigation: {
            nextEl: `#${containerId} .swiper-button-next`,
            prevEl: `#${containerId} .swiper-button-prev`,
        },
        scrollbar: {
            el: `#${containerId} .swiper-scrollbar`,
        },
    });

    // Recria os carrosséis quando as listas chegam da API
    useEffect(() => {
        if (popular.length === 0 && recente.length === 0) return;

        if (swiperPopularRef.current) swiperPopularRef.current.destroy(true, true);
        if (swiperRecenteRef.current) swiperRecenteRef.current.destroy(true, true);

        swiperPopularRef.current = new Swiper("#projetosPopular", createSwiperOptions("projetosPopular"));
        swiperRecenteRef.current = new Swiper("#projetosRecentes", createSwiperOptions("projetosRecentes"));

        return () => {
            if (swiperPopularRef.current) {
                swiperPopularRef.current.destroy(true, true);
                swiperPopularRef.current = null;
            }
            if (swiperRecenteRef.current) {
                swiperRecenteRef.current.destroy(true, true);
                swiperRecenteRef.current = null;
            }
        };
    }, [popular, recente]);

    return (
        <>
        <main className="main-explorar">
            <div className="wave0-explorar"></div>

            <section className="waves">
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

            <h1 id="popularTitle">Popular</h1>
            <div id="projetosPopular" className="swiper">
                <div className="swiper-wrapper" id="projetos-popular">
                    {popular.map((projeto) => (
                        <div className="swiper-slide" key={projeto.idProjeto}>
                            <CardProjeto projeto={projeto} />
                        </div>
                    ))}
                </div>
                <div className="swiper-pagination"></div>
                <div className="swiper-button-prev"></div>
                <div className="swiper-button-next"></div>
            </div>

            <h1 id="recomendadosTitle">Recente</h1>
            <div id="projetosRecentes" className="swiper">
                <div className="swiper-wrapper" id="projetos-recentes">
                    {recente.map((projeto) => (
                        <div className="swiper-slide" key={projeto.idProjeto}>
                            <CardProjeto projeto={projeto} />
                        </div>
                    ))}
                </div>
                <div className="swiper-pagination"></div>
                <div className="swiper-button-prev"></div>
                <div className="swiper-button-next"></div>
            </div>

            <div id="recado-container">
                <div className="recado">
                    <p>Já pensou em publicar seu próprio projeto no AraraPost? <Link to="/criar">Clique aqui</Link> e comece agora uma
                        nova jornada na plataforma!
                    </p>
                </div>
            </div>
        </main>
        </>
    );
}

export default ExplorarContent;