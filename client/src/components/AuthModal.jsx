import { useState } from "react";
import imgGithub from "../assets/Imagens/github.png";
import imgGoogle from "../assets/Imagens/google.png";
import imgLinkedin from "../assets/Imagens/linkedin.png";
import { apiFetch, salvarToken } from "../config/api";

function AuthModal({ tipoInicial, onClose, onLogin }) {
    const [tipo, setTipo] = useState(tipoInicial);

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");

    const [mensagem, setMensagem] = useState("");
    const [carregando, setCarregando] = useState(false);
    const [precisaConfirmar, setPrecisaConfirmar] = useState(false);
    const [mensagemOk, setMensagemOk] = useState(false);

    const handleOverlayClick = (e) => {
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
        setMensagemOk(false);

        try {
            const resposta = await apiFetch("/api/usuarios", {
                method: "POST",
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

            // A conta só é liberada depois de confirmar o link enviado por e-mail
            setPrecisaConfirmar(true);
            setMensagemOk(true);
            setMensagem(dados.mensagem);

        } catch (erro) {
            setMensagem(erro.message);
            console.error("Erro:", erro);

        } finally {
            setCarregando(false);
        }
    }

    async function handleLogin() {
        if (!email.trim() || !senha) {
            setMensagem("Preencha e-mail e senha.");
            return;
        }

        setCarregando(true);
        setMensagem("");

        try {
            const resposta = await apiFetch("/api/usuarios/login", {
                method: "POST",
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
                setPrecisaConfirmar(dados.codigo === "EMAIL_NAO_VERIFICADO");
                throw new Error(dados.erro || "Erro ao fazer login.");
            }

            if (dados.token) {
                salvarToken(dados.token);
            }

            setMensagem(dados.mensagem);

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

    async function handleReenviar() {
        setCarregando(true);

        try {
            const resposta = await apiFetch("/api/usuarios/reenviar-confirmacao", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email })
            });
            const dados = await resposta.json();
            setMensagemOk(resposta.ok);
            setMensagem(dados.mensagem || dados.erro || "Não foi possível reenviar.");
        } catch (erro) {
            console.error("Erro:", erro);
            setMensagem("Não foi possível reenviar.");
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
                        onClick={ehLogin ? handleLogin : handleCadastro}
                        disabled={carregando}
                    >
                        {carregando
                            ? "Carregando..."
                            : ehLogin
                                ? "Entrar"
                                : "Cadastrar"
                        }
                    </button>

                    {mensagem && (
                        <p className={`auth-aviso ${mensagemOk ? "auth-aviso-ok" : "auth-aviso-erro"}`}>
                            {mensagem}
                        </p>
                    )}

                    {precisaConfirmar && (
                        <button type="button" className="auth-reenviar" onClick={handleReenviar} disabled={carregando}>
                            Reenviar e-mail de confirmação
                        </button>
                    )}
                </div>
            </main>
        </div>
    );
}

export default AuthModal;
