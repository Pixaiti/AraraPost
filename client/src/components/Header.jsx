import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/Imagens/AraraPostLogo.png";
import imgDarkMode from "../assets/Imagens/DarkMode.png";
import AuthModal from "./AuthModal";

const IMG_PERFIL_PADRAO = "/assets/Imagens/perfil.png";

function Header() {
    const navigate = useNavigate();
    const [modalAberto, setModalAberto] = useState(null);   // "login" | "cadastro" | null
    const [logado, setLogado] = useState(null);             // null = ainda verificando | true | false
    const [fotoPerfil, setFotoPerfil] = useState(null);     // URL da foto do usuário logado (null = perfil.png)
    const [modoEscuro, setModoEscuro] = useState(false);    // NOVO: estado do modo escuro
    const [pesquisa, setPesquisa] = useState(() =>
        window.location.pathname === "/explorar"
            ? new URLSearchParams(window.location.search).get("q") || ""
            : ""
    );

    // Pergunta ao back-end quem está logado (o cookie "token" vai junto)
    const carregarUsuario = useCallback(() => {
        return fetch("http://localhost:3000/api/usuarios/me", { credentials: "include" })
            .then((res) => (res.ok ? res.json() : null))
            .then((dados) => {
                setLogado(Boolean(dados?.usuario));
                setFotoPerfil(dados?.usuario?.perfil || null);
            })
            .catch(() => setLogado(false));
    }, []);

    useEffect(() => {
        carregarUsuario();

        // A página de perfil avisa quando a foto é trocada
        const atualizar = (e) => setFotoPerfil(e.detail || null);
        window.addEventListener("perfil-atualizado", atualizar);
        return () => window.removeEventListener("perfil-atualizado", atualizar);
    }, [carregarUsuario]);

    // NOVO: alterna o tema escuro (ajuste se você já tiver essa lógica em outro lugar)
    const alternarTema = () => {
        setModoEscuro((atual) => {
            document.documentElement.classList.toggle("dark", !atual);
            return !atual;
        });
    };

    // Enter na barra de pesquisa: vai para /explorar com o termo
    const handlePesquisaKeyDown = (e) => {
        if (e.key !== "Enter") return;

        const termo = pesquisa.trim();
        if (!termo) return;

        navigate(`/explorar?q=${encodeURIComponent(termo)}`);
    };

    // Login/cadastro concluído: fecha o modal e atualiza o estado do Header
    const handleLogin = () => {
        setModalAberto(null);
        carregarUsuario();
    };

    return (
        <>
        <header>
            <div className="header">
                <ul className="nav1">
                    <img src={logo} alt="Logo AraraPost" className="logo" />
                    <li><Link to="/">Início</Link></li>
                    <li><Link to="/explorar">Explorar</Link></li>
                    <li><Link to="/criar-projeto">Criar</Link></li>
                    <li><Link to="/sobre">Sobre nós</Link></li>
                </ul>

                <input
                    className="searchBar"
                    type="text"
                    placeholder="Pesquisar projeto..."
                    value={pesquisa}
                    onChange={(e) => setPesquisa(e.target.value)}
                    onKeyDown={handlePesquisaKeyDown}
                />

                <ul className="nav2">
                    <li>
                        <button className="login" id="login" onClick={() => setModalAberto("login")}>
                            Entrar
                        </button>
                    </li>
                    <li>
                        <button className="cadastro" id="cadastro" onClick={() => setModalAberto("cadastro")}>
                            Cadastrar
                        </button>
                    </li>
                    <li>
                        <Link to="/perfil">
                            <img
                                src={fotoPerfil || IMG_PERFIL_PADRAO}
                                alt="Perfil"
                                style={{
                                    height: '5vh',
                                    width: '5vh',
                                    borderRadius: '50%',
                                    objectFit: 'cover',
                                }}
                            />
                        </Link>
                    </li>
                    <li>
                        <button
                            className="darkMode"
                            id="darkMode"
                            type="button"
                            aria-label={modoEscuro ? "Ativar modo claro" : "Ativar modo escuro"}
                            aria-pressed={modoEscuro}
                            onClick={alternarTema}
                        >
                            <img src={imgDarkMode} alt="" style={{ height: '4vh' }} />
                        </button>
                    </li>
                </ul>
            </div>

            <svg className="header1" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
            </svg>
            <svg className="header2" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
            </svg>
            <svg className="header3" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
            </svg>
        </header>

        {modalAberto && (
            <AuthModal
                tipoInicial={modalAberto}
                onClose={() => setModalAberto(null)}
                onLogin={handleLogin}
            />
        )}
        </>
    );
}

export default Header;