import { useState, useEffect, useLayoutEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/Imagens/AraraPostLogo.png";
import imgDarkMode from "../assets/Imagens/DarkMode.png";
import AuthModal from "./AuthModal";
import Logout from "./LogOut";
import { API_URL } from "../config/api";

const IMG_PERFIL_PADRAO = "/assets/Imagens/perfil.png";
const CHAVE_TEMA = "tema"; // localStorage: "escuro" | "claro"

// Lê a escolha de tema salva (o localStorage pode estar bloqueado, por isso o try/catch)
function temaSalvoEscuro() {
    try {
        return localStorage.getItem(CHAVE_TEMA) === "escuro";
    } catch (_) {
        return false;
    }
}

function Header() {
    const navigate = useNavigate();
    const [modalAberto, setModalAberto] = useState(null);   // "login" | "cadastro" | null
    const [logoutAberto, setLogoutAberto] = useState(false); // card de confirmação de logout
    const [logado, setLogado] = useState(null);             // null = ainda verificando | true | false
    const [fotoPerfil, setFotoPerfil] = useState(null);     // URL da foto do usuário logado (null = perfil.png)
    const [modoEscuro, setModoEscuro] = useState(temaSalvoEscuro); // tema escolhido (lembrado entre visitas)
    const [pesquisa, setPesquisa] = useState(() =>
        window.location.pathname === "/explorar"
            ? new URLSearchParams(window.location.search).get("q") || ""
            : ""
    );

    // Pergunta ao back-end quem está logado (o cookie "token" vai junto)
    const carregarUsuario = useCallback(() => {
        return fetch(`${API_URL}/api/usuarios/me`, { credentials: "include" })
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

    // Aplica o tema na página (classe "modo-escuro" no <html>, que o App.css usa em ":root.modo-escuro").
    // useLayoutEffect roda antes da tela ser pintada, evitando piscar o tema claro.
    useLayoutEffect(() => {
        document.documentElement.classList.toggle("modo-escuro", modoEscuro);
    }, [modoEscuro]);

    const alternarTema = () => {
        const novo = !modoEscuro;
        setModoEscuro(novo);
        try {
            localStorage.setItem(CHAVE_TEMA, novo ? "escuro" : "claro");
        } catch (_) { /* sem localStorage: o tema vale só nesta visita */ }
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

    // Logout concluído: limpa o estado do Header e volta para o início
    const handleLogoutSucesso = () => {
        setLogado(false);
        setFotoPerfil(null);
        setLogoutAberto(false);
        navigate("/");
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
                    {/* Deslogado: Entrar e Cadastrar. Logado: só o botão Sair. */}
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
                    {logado === true && (
                        <li>
                            <button className="logOut" id="logOut" onClick={() => setLogoutAberto(true)}>
                                Sair
                            </button>
                        </li>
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