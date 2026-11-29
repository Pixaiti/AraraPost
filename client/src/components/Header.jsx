import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/Imagens/AraraPostLogo.png";
import imgPerfil from "../assets/Imagens/perfil.png";
import imgDarkMode from "../assets/Imagens/DarkMode.png";
import AuthModal from "./AuthModal";
 
function Header() {
    const [modalAberto, setModalAberto] = useState(null);
    const [fotoPerfil, setFotoPerfil] = useState(null); // URL da foto do usuário logado (null = perfil.png)

    // Busca a foto do usuário logado; sem login (401) ou sem foto, mantém o perfil.png
    useEffect(() => {
        fetch("http://localhost:3000/api/usuarios/me", { credentials: "include" })
            .then((res) => (res.ok ? res.json() : null))
            .then((dados) => setFotoPerfil(dados?.usuario?.perfil || null))
            .catch(() => {});

        // A página de perfil avisa quando a foto é trocada
        const atualizar = (e) => setFotoPerfil(e.detail || null);
        window.addEventListener("perfil-atualizado", atualizar);
        return () => window.removeEventListener("perfil-atualizado", atualizar);
    }, []);
 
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
 
                <input className="searchBar" type="text" placeholder="Pesquisar projeto..." />
 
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
                                src={fotoPerfil || imgPerfil}
                                alt="Perfil"
                                style={fotoPerfil
                                    ? { height: '5vh', width: '5vh', borderRadius: '50%', objectFit: 'cover' }
                                    : { height: '5vh' }}
                            />
                        </Link>
                    </li>
                    <li>
                        <button className="darkMode" id="darkMode">
                            <img src={imgDarkMode} alt="Modo Escuro" style={{ height: '4vh' }} />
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
            <AuthModal tipoInicial={modalAberto} onClose={() => setModalAberto(null)} />
        )}
        </>
    );
}
 
export default Header;
