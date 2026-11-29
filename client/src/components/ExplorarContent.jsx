import { useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Swiper from "swiper";
import { Navigation, Pagination, Scrollbar } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import CardProjeto from "./CardProjeto";
import { API_URL } from "../config/api";

const API = `${API_URL}/api/projetos`;

function ExplorarContent() {
    const [popular, setPopular] = useState([]); // NOVO: vem da API
    const [recente, setRecente] = useState([]); // NOVO: vem da API

    // Pesquisa feita no Header: /explorar?q=texto
    const [searchParams] = useSearchParams();
    const consulta = (searchParams.get("q") || "").trim();
    const [resultados, setResultados] = useState([]);
    const [buscando, setBuscando] = useState(false);
    const [erroBusca, setErroBusca] = useState("");

    const swipersRef = useRef({});

    // Pesquisa na API sempre que o texto da URL muda
    useEffect(() => {
        setResultados([]);
        setErroBusca("");

        if (!consulta) {
            setBuscando(false);
            return;
        }

        let cancelado = false; // ignora respostas antigas se o usuário pesquisar de novo
        setBuscando(true);

        fetch(`${API}/busca?q=${encodeURIComponent(consulta)}`, { credentials: "include" })
            .then(async (res) => {
                if (res.status === 401) throw new Error("Faça login para pesquisar projetos.");
                if (!res.ok) throw new Error("Não foi possível pesquisar agora.");
                return res.json();
            })
            .then((dados) => {
                if (!cancelado) setResultados(dados);
            })
            .catch((err) => {
                if (!cancelado) setErroBusca(err.message);
                console.error("Erro na pesquisa:", err);
            })
            .finally(() => {
                if (!cancelado) setBuscando(false);
            });

        return () => {
            cancelado = true;
        };
    }, [consulta]);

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

    // Recria os carrosséis quando as listas (ou o resultado da pesquisa) mudam
    useEffect(() => {
        const listas = {
            projetosBusca: resultados,
            projetosPopular: popular,
            projetosRecentes: recente,
        };

        Object.entries(listas).forEach(([id, lista]) => {
            if (lista.length > 0 && document.getElementById(id)) {
                swipersRef.current[id] = new Swiper(`#${id}`, createSwiperOptions(id));
            }
        });

        return () => {
            Object.values(swipersRef.current).forEach((swiper) => swiper.destroy(true, true));
            swipersRef.current = {};
        };
    }, [resultados, popular, recente]);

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

            {consulta && (
                <>
                    <h1 id="resultadosTitle">Resultados para “{consulta}”</h1>

                    {buscando && <p className="busca-aviso">Nenhum projeto encontrado para essa pesquisa.</p>}
                    {!buscando && erroBusca && <p className="busca-aviso">{erroBusca}</p>}
                    {!buscando && !erroBusca && resultados.length === 0 && (
                        <p className="busca-aviso">Nenhum projeto encontrado para essa pesquisa.</p>
                    )}

                    {resultados.length > 0 && (
                        <div id="projetosBusca" className="swiper">
                            <div className="swiper-wrapper">
                                {resultados.map((projeto) => (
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
                </>
            )}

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