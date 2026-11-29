import { useState, useEffect, useRef } from "react";
import Swiper from "swiper";
import { Navigation, Pagination, Scrollbar } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import CardProjeto from "./CardProjeto";
import { useUsuario } from "../context/UsuarioContext";

const API = process.env.API_PUBLIC_URL || "http://localhost:3000/api/projetos";
const IMG_PERFIL_PADRAO = "/assets/Imagens/perfil.png";

function PerfilContent() {
    const { usuario, setUsuario } = useUsuario();
    const [meusProjetos, setMeusProjetos] = useState([]);
    const [projetosCurtidos, setProjetosCurtidos] = useState([]);

    const meusRef = useRef(null);
    const curtidosRef = useRef(null);

    // Busca as duas listas de projetos
    useEffect(() => {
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

    // Cria os carrosséis depois que os slides estão no DOM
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

    // Troca a foto: envia ao back (bucket + banco) e atualiza o contexto,
    // que atualiza banner e header ao mesmo tempo
    async function handleFotoChange(e) {
        const arquivo = e.target.files?.[0];
        if (!arquivo) return;

        const formData = new FormData();
        formData.append("foto", arquivo);

        try {
            const resposta = await fetch(process.env.API_PUBLIC_URL || "http://localhost:3000/api/perfil/foto", {
                method: "PUT",
                credentials: "include",
                body: formData,
            });
            const dados = await resposta.json();
            if (!resposta.ok) throw new Error(dados.erro || "Erro ao enviar a foto.");

            setUsuario((atual) => ({ ...atual, perfil: `${dados.perfil}?v=${Date.now()}` }));
        } catch (erro) {
            console.error("Erro ao trocar foto:", erro);
            alert(erro.message);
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
                {meusProjetos.length === 0 ? (
                    // NOVO: mensagem quando não há projetos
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
                    // NOVO: mensagem quando não há curtidos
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