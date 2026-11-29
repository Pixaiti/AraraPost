import { useState, useEffect } from "react";
import Swiper from "swiper";
import { Navigation, Pagination, Scrollbar } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import CardProjeto from "./CardProjeto";
import { API_URL } from "../config/api";

const API = `${API_URL}/api/projetos`;

function HomeContent() {
    const [destaque, setDestaque] = useState([]);        // ALTERADO: vem da API
    const [recomendados, setRecomendados] = useState([]); // ALTERADO: vem da API

    // Busca as duas listas na API
    useEffect(() => {
        const buscar = (rota, setLista) =>
            fetch(`${API}/${rota}`, { credentials: "include" })
                .then((res) => {
                    if (!res.ok) throw new Error(`Erro em ${rota}`);
                    return res.json();
                })
                .then(setLista)
                .catch((err) => console.error(err));

        buscar("destaque", setDestaque);
        buscar("recomendados", setRecomendados);
    }, []);

    // Cria os carrosséis depois que os slides estão no DOM.
    // As instâncias ficam em variáveis locais do effect, sem refs.
    useEffect(() => {
        const swiperOptions = {
            modules: [Navigation, Pagination, Scrollbar],
            direction: "horizontal",
            slidesPerView: 1,
            breakpoints: {
                640: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
            },
            pagination: {
                el: "#projetosDestaque .swiper-pagination",
                bulletClass: "numeroPagination",
                bulletActiveClass: "numero-active",
                renderBullet: (index, className) =>
                    '<span class="' + className + '">' + (index + 1) + "</span>",
                clickable: true,
            },
            navigation: {
                nextEl: "#projetosDestaque .swiper-button-next",
                prevEl: "#projetosDestaque .swiper-button-prev",
            },
            scrollbar: {
                el: "#projetosDestaque .swiper-scrollbar",
            },
        };

        // Cada carrossel usa seus próprios seletores de paginação e navegação
        const optDestaque = { ...swiperOptions };
        const optRecomendados = {
            ...swiperOptions,
            pagination: {
                ...swiperOptions.pagination,
                el: "#projetosRecomendados .swiper-pagination",
            },
            navigation: {
                nextEl: "#projetosRecomendados .swiper-button-next",
                prevEl: "#projetosRecomendados .swiper-button-prev",
            },
            scrollbar: {
                el: "#projetosRecomendados .swiper-scrollbar",
            },
        };

        const elDestaque = document.querySelector("#projetosDestaque");
        const elRecomendados = document.querySelector("#projetosRecomendados");

        const swiperDestaque = elDestaque ? new Swiper(elDestaque, optDestaque) : null;
        const swiperRecomendados = elRecomendados ? new Swiper(elRecomendados, optRecomendados) : null;

        return () => {
            if (swiperDestaque) swiperDestaque.destroy(true, true);
            if (swiperRecomendados) swiperRecomendados.destroy(true, true);
        };
    }, [destaque, recomendados]);

    return (
        <>
        <main>
            <h1 id="destaqueTitle">Em Destaque</h1>
            <div id="projetosDestaque" className="swiper">
                <div id="projetos-destaque" className="swiper-wrapper">
                    {destaque.map((projeto) => (
                        <div className="swiper-slide" key={projeto.idProjeto}>
                            <CardProjeto projeto={projeto} />
                        </div>
                    ))}
                </div>
                <div className="swiper-pagination"></div>
                <div className="swiper-button-prev"></div>
                <div className="swiper-button-next"></div>
            </div>

            <h1 id="recomendadosTitle">Recomendados</h1>
            <div id="projetosRecomendados" className="swiper">
                <div id="projetos-recomendados" className="swiper-wrapper">
                    {recomendados.map((projeto) => (
                        <div className="swiper-slide" key={projeto.idProjeto}>
                            <CardProjeto projeto={projeto} />
                        </div>
                    ))}
                </div>
                <div className="swiper-pagination"></div>
                <div className="swiper-button-prev"></div>
                <div className="swiper-button-next"></div>
            </div>
        </main>
        </>
    );
}

export default HomeContent;