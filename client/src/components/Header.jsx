import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/Imagens/AraraPostLogo.png";
import imgPerfil from "../assets/Imagens/perfil.png";
import imgDarkMode from "../assets/Imagens/DarkMode.png";
import AuthModal from "./AuthModal";
 
function Header() {
    const [modalAberto, setModalAberto] = useState(null);
 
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
                            <img src={imgPerfil} alt="Perfil" style={{ height: '5vh' }} />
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
