import { useState, useEffect, useLayoutEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/Imagens/AraraPostLogo.png";
import imgDarkMode from "../assets/Imagens/DarkMode.png";
import AuthModal from "./AuthModal";
import Logout from "./LogOut";
import { apiFetch, salvarToken } from "../config/api";
import { useUsuario } from "../context/UsuarioContext";

const IMG_PERFIL_PADRAO = "/assets/Imagens/perfil.png";
const CHAVE_TEMA = "tema";

// [ALTERADO] width com boxSizing "border-box": o padding do .cadastro fica incluído na medida,
// em vez de ser somado por fora do minWidth (que deixava o botão maior)
const LARGURA_BOTAO_CADASTRAR = { boxSizing: "border-box", width: "5rem" };

function temaSalvoEscuro() {
    try {
        return localStorage.getItem(CHAVE_TEMA) === "escuro";
    } catch (_) {
        return false;
    }
}

function Header() {
    const navigate = useNavigate();
    const { setUsuario } = useUsuario();
    const [modalAberto, setModalAberto] = useState(null);
    const [logoutAberto, setLogoutAberto] = useState(false);
    const [logado, setLogado] = useState(null);
    const [fotoPerfil, setFotoPerfil] = useState(null);
    const [modoEscuro, setModoEscuro] = useState(temaSalvoEscuro);
    const [pesquisa, setPesquisa] = useState(() =>
        window.location.pathname === "/explorar"
            ? new URLSearchParams(window.location.search).get("q") || ""
            : ""
    );

    const carregarUsuario = useCallback(() => {
        return apiFetch("/api/usuarios/me")
            .then((res) => (res.ok ? res.json() : null))
            .then((dados) => {
                const user = dados?.usuario ?? null;
                setLogado(Boolean(user));
                setFotoPerfil(user?.perfil || null);
                setUsuario(user);
                if (!user) salvarToken(null);
            })
            .catch(() => {
                setLogado(false);
                setUsuario(null);
            });
    }, [setUsuario]);

    useEffect(() => {
        carregarUsuario();

        const atualizar = (e) => setFotoPerfil(e.detail || null);
        window.addEventListener("perfil-atualizado", atualizar);
        return () => window.removeEventListener("perfil-atualizado", atualizar);
    }, [carregarUsuario]);

    useLayoutEffect(() => {
        document.documentElement.classList.toggle("modo-escuro", modoEscuro);
    }, [modoEscuro]);

    const alternarTema = () => {
        const novo = !modoEscuro;
        setModoEscuro(novo);
        try {
            localStorage.setItem(CHAVE_TEMA, novo ? "escuro" : "claro");
        } catch (_) {}
    };

    const handlePesquisaKeyDown = (e) => {
        if (e.key !== "Enter") return;

        const termo = pesquisa.trim();
        if (!termo) return;

        navigate(`/explorar?q=${encodeURIComponent(termo)}`);
    };

    const handleLogin = () => {
        setModalAberto(null);
        carregarUsuario();
    };

    const handleLogoutSucesso = () => {
        setLogado(false);
        setFotoPerfil(null);
        setUsuario(null);
        setLogoutAberto(false);
        navigate("/");
    };

    return (
        <>
        <header>
            <div className="header">
                <ul className="nav1">
                    {/* Clicar na arara leva para a página inicial */}
                    <Link to="/" aria-label="Ir para a página inicial" style={{ display: "flex", cursor: "pointer" }}>
                        <img src={logo} alt="Logo AraraPost" className="logo" />
                    </Link>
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
                    {logado === false && (
                        <>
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
                        </>
                    )}
                    {/* Sair ocupa o lugar do Cadastrar (fundo preto, letra azul);
                        o Entrar vira um espaço invisível à esquerda, como antes */}
                    {logado === true && (
                        <>
                            <li aria-hidden="true" style={{ visibility: "hidden" }}>
                                <button className="login" tabIndex={-1} type="button">
                                    Entrar
                                </button>
                            </li>
                            <li>
                                <button
                                    className="cadastro"
                                    id="logOut"
                                    onClick={() => setLogoutAberto(true)}
                                    style={LARGURA_BOTAO_CADASTRAR}
                                >
                                    Sair
                                </button>
                            </li>
                        </>
                    )}
                    <li>
                        <Link to="/perfil">
                            <img className="header-avatar" src={fotoPerfil || IMG_PERFIL_PADRAO} alt="Perfil" />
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

        {logoutAberto && (
            <div
                className="auth-overlay"
                onClick={(e) => {
                    if (e.target === e.currentTarget) setLogoutAberto(false);
                }}
            >
                <Logout
                    onLogoutSuccess={handleLogoutSucesso}
                    onCancel={() => setLogoutAberto(false)}
                />
            </div>
        )}
        </>
    );
}

export default Header;