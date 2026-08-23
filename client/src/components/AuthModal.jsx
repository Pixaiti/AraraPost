import { useState } from "react";
import imgGithub from "../assets/Imagens/github.png";
import imgGoogle from "../assets/Imagens/google.png";
import imgLinkedin from "../assets/Imagens/linkedin.png";
 
function AuthModal({ tipoInicial, onClose }) {
    const [tipo, setTipo] = useState(tipoInicial); // "login" | "cadastro"
 
    const handleOverlayClick = (e) => {
        // Só fecha se o clique foi no overlay em si, não em algo dentro do modal
        if (e.target === e.currentTarget) {
            onClose();
        }
    };
 
    const ehLogin = tipo === "login";
 
    return (
        <div className="auth-overlay" onClick={handleOverlayClick}>
            <main className="main-CadastroLogin">
                <div className="esq">
                    <h1 id="title-esq">Bem vindo!</h1>
                    <p id="text1">Crie sua conta agora no AraraPost para interagir e publicar seus projetos!</p>
                    <p id="text2">{ehLogin ? "Ainda não possui uma conta?" : "Já possui uma conta?"}</p>
                    <button
                        id={ehLogin ? "cadastrar" : "entrar"}
                        onClick={() => setTipo(ehLogin ? "cadastro" : "login")}
                    >
                        {ehLogin ? "Cadastrar" : "Entrar"}
                    </button>
                </div>
 
                <div className="dir">
                    <h1 id="title-dir">{ehLogin ? "Entre com sua conta" : "Crie uma nova conta"}</h1>
                    <span id="text3" onClick={onClose} style={{ cursor: "pointer" }}>Voltar</span>
 
                    <ul className="imagens">
                        <li><img src={imgGithub} alt="" /></li>
                        <li><img src={imgGoogle} alt="" /></li>
                        <li><img src={imgLinkedin} alt="" /></li>
                    </ul>
 
                    <ul className="inputs">
                        {!ehLogin && (
                            <li><input id="apelido-input" type="text" placeholder="Apelido" /></li>
                        )}
                        <li><input id="email-input" type="text" placeholder="Email" /></li>
                        <li><input id="senha-input" type="text" placeholder="Senha" /></li>
                    </ul>
 
                    <button id={ehLogin ? "entrar" : "cadastrar"}>
                        {ehLogin ? "Entrar" : "Cadastrar"}
                    </button>
                </div>
            </main>
        </div>
    );
}
 
export default AuthModal;