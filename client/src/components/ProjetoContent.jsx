import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Heart, Eye } from "lucide-react";
 
function ProjetoContent() {
    const { id } = useParams();
    const [projeto, setProjeto] = useState(null);
    const [carregando, setCarregando] = useState(true);
 
    useEffect(() => {
        fetch("/Projetos.json")
            .then((res) => res.json())
            .then((data) => {
                const encontrado = data.find(
                    (p) => String(p.idProjeto) === String(id)
                );
                setProjeto(encontrado || null);
                setCarregando(false);
            })
            .catch((err) => {
                console.error("Erro ao carregar Projetos.json:", err);
                setCarregando(false);
            });
    }, [id]);
 
    if (carregando) {
        return null;
    }
 
    if (!projeto) {
        return (
            <main className="main-projeto">
                <p>Projeto não encontrado.</p>
            </main>
        );
    }
 
    return (
        <>
        <div className="wave0-explorar"></div>

            <section className="waves-projeto">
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
        <main className="main-projeto">
            
 
            <section id="projeto-info">
                <div id="capa-projeto">
                    <img src={projeto.capa} alt="" />
                </div>
 
                <section className="conteudo-projeto">
                    <ul className="titulo-tipo">
                        <li className="conteudo-lista" id="titulo"><h1>{projeto.titulo}</h1></li>
                        <li className="conteudo-lista" id="tipo"><p><b>#</b> {projeto.tipo}</p></li>
                    </ul>
                    <ul className="criador-descricao">
                        <li className="conteudo-lista" id="criador"><img src="/assets/Imagens/perfil.png" alt="" /><b>Por:</b>Pixaiti</li>
                        <li className="conteudo-lista" id="descricao"><b>Descrição:</b> {projeto.descricao}</li>
                    </ul>
 
                    <span className="tags-estagio">
                        <ul className="tags">
                            <li>Extensão</li>
                            <li>Biologia</li>
                            <li>Histórias</li>
                            <li>Imagem</li>
                            <li>Wallpaper</li>
                        </ul>
 
                        <p id="estagio"><b>#</b> {projeto.estagio}</p>
                    </span>
 
                    <span className="popularidade-atualização">
                        <ul className="popularidade">
                            <li><Eye className="numero-interacoes"/>{projeto.numeroVizualizacoes}</li>
                            <li><Heart className="numero-interacoes"/>{projeto.numeroCurtidas}</li>
                        </ul>
 
                        <ul className="datas">
                            <li id="data-criacao"><b>Criado em: </b>{projeto.dataPublicacao}</li>
                            <li id="data-atualização"><b>Atualizado em: </b>{projeto.dataAtualizacao}</li>
                        </ul>
                    </span>
                </section>
 
                <div className="div-lista-arquivos">
                    <ul className="lista-arquivos">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <li key={index}><img src={projeto.capa} alt="" /></li>
                        ))}
                    </ul>
                </div>
            </section>
        </main>
        </>
    );
}
 
export default ProjetoContent;
 