import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Swiper from "swiper";
import { Navigation, Pagination, Scrollbar } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import { Heart, Eye } from "lucide-react";
 
function ExplorarContent() {
    const [projetos, setProjetos] = useState([]);
 
    const swiperPopularRef = useRef(null);
    const swiperRecenteRef = useRef(null);
 
    useEffect(() => {
        fetch("/Projetos.json")
            .then((res) => res.json())
            .then((data) => setProjetos(data))
            .catch((err) => console.error("Erro ao carregar projetos.json:", err));
    }, []);
 
    const listaProjetosPopular = projetos.slice(0, 10);
    // Recomendados = todos os projetos carregados
    const listaProjetosRecente = projetos;
 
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
 
    // Inicializa os carrosséis só depois que os slides já existem no DOM
    // (ou seja, depois que "projetos" foi preenchido pelo fetch)
    useEffect(() => {
        if (projetos.length === 0) return;
 
        // Destrói instâncias antigas antes de recriar, evitando duplicidade
        // caso o componente re-renderize (ex: Strict Mode, dados atualizados)
        if (swiperPopularRef.current) {
            swiperPopularRef.current.destroy(true, true);
        }
        if (swiperRecenteRef.current) {
            swiperRecenteRef.current.destroy(true, true);
        }
 
        swiperPopularRef.current = new Swiper(
            "#projetosPopular",
            createSwiperOptions("projetosPopular")
        );
        swiperRecenteRef.current = new Swiper(
            "#projetosRecentes",
            createSwiperOptions("projetosRecentes")
        );
 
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
    }, [projetos]);
 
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
                    {listaProjetosPopular.map((projeto) => (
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
 
            <h1 id="recomendadosTitle">Recente</h1>
            <div id="projetosRecentes" className="swiper">
                <div className="swiper-wrapper" id="projetos-recentes">
                    {listaProjetosRecente.map((projeto) => (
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