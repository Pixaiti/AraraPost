import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Swiper from "swiper";
import { Navigation, Pagination, Scrollbar } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import { Heart, Eye } from "lucide-react";

function HomeContent() {
    const [projetos, setProjetos] = useState([]);
 
    const swiperDestaqueRef = useRef(null);
    const swiperRecomendadosRef = useRef(null);
 
    useEffect(() => {
        fetch("/Projetos.json")
            .then((res) => res.json())
            .then((data) => setProjetos(data))
            .catch((err) => console.error("Erro ao carregar projetos.json:", err));
    }, []);
 
    // Mesmo critério usado no script original: destaque = projetos com id <= 3
    const listaProjetosDestaque = projetos.filter((projeto) => projeto.idProjeto <= 3);
    // Recomendados = todos os projetos carregados
    const listaProjetosRecomendados = projetos;
 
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
 
    // Inicializa os carrosséis só depois que os slides já existem no DOM
    // (ou seja, depois que "projetos" foi preenchido pelo fetch)
    useEffect(() => {
        if (projetos.length === 0) return;
 
        // Destrói instâncias antigas antes de recriar, evitando duplicidade
        // caso o componente re-renderize (ex: Strict Mode, dados atualizados)
        if (swiperDestaqueRef.current) {
            swiperDestaqueRef.current.destroy(true, true);
        }
        if (swiperRecomendadosRef.current) {
            swiperRecomendadosRef.current.destroy(true, true);
        }
 
        swiperDestaqueRef.current = new Swiper("#projetosDestaque", swiperOptions);
        swiperRecomendadosRef.current = new Swiper("#projetosRecomendados", swiperOptions);
 
        return () => {
            if (swiperDestaqueRef.current) {
                swiperDestaqueRef.current.destroy(true, true);
                swiperDestaqueRef.current = null;
            }
            if (swiperRecomendadosRef.current) {
                swiperRecomendadosRef.current.destroy(true, true);
                swiperRecomendadosRef.current = null;
            }
        };
    }, [projetos]);
 
    return (
        <>
        <main>
            <h1 id="destaqueTitle">Em Destaque</h1>
            <div id="projetosDestaque" className="swiper">
                <div id="projetos-destaque" className="swiper-wrapper">
                    {listaProjetosDestaque.map((projeto) => (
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
 
            <h1 id="recomendadosTitle">Recomendados</h1>
            <div id="projetosRecomendados" className="swiper">
                <div id="projetos-recomendados" className="swiper-wrapper">
                    {listaProjetosRecomendados.map((projeto) => (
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
        </main>
        </>
    );
}
 
export default HomeContent;