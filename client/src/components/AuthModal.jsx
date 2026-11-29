import { useState } from "react";
import imgGithub from "../assets/Imagens/github.png";
import imgGoogle from "../assets/Imagens/google.png";
import imgLinkedin from "../assets/Imagens/linkedin.png";

function AuthModal({ tipoInicial, onClose, onLogin }) { // ALTERADO: recebe a prop onLogin (opcional)
    const [tipo, setTipo] = useState(tipoInicial); // "login" | "cadastro"

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");

    const [mensagem, setMensagem] = useState("");
    const [carregando, setCarregando] = useState(false);

    const handleOverlayClick = (e) => {
        // Só fecha se o clique foi no overlay em si, não em algo dentro do modal
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const ehLogin = tipo === "login";

    async function handleCadastro() {
        const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailValido.test(email.trim())) {
            setMensagem("Digite um e-mail válido.");
            return;
        }

        setCarregando(true);
        setMensagem("");

        try {
            const resposta = await fetch(process.env.API_PUBLIC_URL || "http://localhost:3000/api/usuarios", {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    nome: nome,
                    email: email,
                    senha: senha
                })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(dados.erro || "Erro ao cadastrar usuário.");
            }

            setMensagem("Usuário cadastrado com sucesso!");

            console.log("Usuário cadastrado:", dados.usuario);

            // o cadastro já deixa o usuário logado (cookie): avisa o Header
            if (onLogin) {
                onLogin(dados.usuario);
            }

        } catch (erro) {
            setMensagem(erro.message);
            console.error("Erro:", erro);

        } finally {
            setCarregando(false);
        }
    }

    // NOVO: envia e-mail e senha para o endpoint de login
    async function handleLogin() {
        if (!email.trim() || !senha) {
            setMensagem("Preencha e-mail e senha.");
            return;
        }

        setCarregando(true);
        setMensagem("");

        try {
            const resposta = await fetch(process.env.API_PUBLIC_URL || "http://localhost:3000/api/usuarios/login", {
                method: "POST",
                credentials: "include", // NOVO: necessário para o navegador aceitar o cookie "token"
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    senha: senha
                })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(dados.erro || "Erro ao fazer login.");
            }

            setMensagem(dados.mensagem);

            console.log("Usuário logado:", dados.usuario);

            // NOVO: avisa o componente pai que o login deu certo (se ele passar a prop onLogin)
            if (onLogin) {
                onLogin(dados.usuario);
            }

        } catch (erro) {
            setMensagem(erro.message);
            console.error("Erro:", erro);

        } finally {
            setCarregando(false);
        }
    }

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
                            <li>
                                <input
                                    id="apelido-input"
                                    type="text"
                                    placeholder="Apelido"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                />
                            </li>
                        )}

                        <li>
                            <input
                                id="email-input"
                                type="email"
                                placeholder="Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </li>

                        <li>
                            <input
                                id="senha-input"
                                type="password"
                                placeholder="Senha"
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                            />
                        </li>
                    </ul>

                    <button
                        id={ehLogin ? "entrar" : "cadastrar"}
                        onClick={ehLogin ? handleLogin : handleCadastro} // ALTERADO: antes era undefined no login
                        disabled={carregando}
                    >
                        {carregando
                            ? "Carregando..."
                            : ehLogin
                                ? "Entrar"
                                : "Cadastrar"
                        }
                    </button>

                    {mensagem && <p>{mensagem}</p>}
                </div>
            </main>
        </div>
    );
}

export default AuthModal;