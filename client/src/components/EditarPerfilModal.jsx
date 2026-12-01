import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch, salvarToken } from "../config/api";
import { useUsuario } from "../context/UsuarioContext";

const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024;
const TAMANHO_MINIMO_SENHA = 8;
const IMG_PERFIL_PADRAO = "/assets/Imagens/perfil.png";

// [ALTERADO] largura do cartão reduzida (antes 460px)
const LARGURA_CARTAO = 380;

const estiloCampo = {
    width: "100%",
    boxSizing: "border-box",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #888",
    fontSize: "1rem",
};

const estiloRotulo = {
    display: "block",
    fontSize: "0.85rem",
    marginBottom: "6px",
    opacity: 0.8,
};

const cssBarraRolagem = `
.modal-editar-perfil-conteudo::-webkit-scrollbar {
    width: 10px;
}
.modal-editar-perfil-conteudo::-webkit-scrollbar-track {
    background: transparent;
    margin: 16px 0;
}
.modal-editar-perfil-conteudo::-webkit-scrollbar-thumb {
    background: var(--azul, #43c4ff);
    border-radius: 20px;
}
`;

function EditarPerfilModal({ emailPublico, onEmailPublicoChange, onFechar }) {
    const { usuario, setUsuario } = useUsuario();
    const navigate = useNavigate();

    const [arquivoFoto, setArquivoFoto] = useState(null);
    const [previewFoto, setPreviewFoto] = useState(null);
    const [novoNome, setNovoNome] = useState(usuario?.nome || "");
    const [emailPendente, setEmailPendente] = useState(emailPublico);
    const [senhaAtual, setSenhaAtual] = useState("");
    const [novaSenha, setNovaSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");

    const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
    const [senhaExclusao, setSenhaExclusao] = useState("");

    const [enviando, setEnviando] = useState(false);
    const [mensagem, setMensagem] = useState("");

    useEffect(() => {
        return () => {
            if (previewFoto) URL.revokeObjectURL(previewFoto);
        };
    }, [previewFoto]);

    function escolherFoto(file) {
        if (!file) return;

        if (!TIPOS_FOTO.includes(file.type)) {
            setMensagem("Escolha uma imagem JPG, PNG, WEBP ou GIF.");
            return;
        }
        if (file.size > TAMANHO_MAXIMO_FOTO) {
            setMensagem("A imagem deve ter no máximo 5 MB.");
            return;
        }

        setMensagem("");
        setArquivoFoto(file);
        setPreviewFoto(URL.createObjectURL(file));
    }

    async function enviarJSON(url, metodo, corpo) {
        const resposta = await apiFetch(url, {
            method: metodo,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(corpo),
        });
        const dados = await resposta.json().catch(() => ({}));

        if (!resposta.ok) {
            throw new Error(dados.erro || "Algo deu errado. Tente novamente.");
        }
        return dados;
    }

    async function salvarTudo() {
        const nomeLimpo = novoNome.trim();
        const nomeMudou = nomeLimpo !== (usuario?.nome || "");
        const emailMudou = emailPendente !== emailPublico;
        const querTrocarSenha = Boolean(novaSenha || confirmarSenha);

        if (!arquivoFoto && !nomeMudou && !emailMudou && !querTrocarSenha) {
            setMensagem("Nenhuma alteração para salvar.");
            return;
        }

        if (nomeMudou && !nomeLimpo) {
            setMensagem("O nome não pode ficar vazio.");
            return;
        }
        if (querTrocarSenha) {
            if (!senhaAtual) {
                setMensagem("Informe a senha atual para trocar a senha.");
                return;
            }
            if (novaSenha.length < TAMANHO_MINIMO_SENHA) {
                setMensagem(`A nova senha deve ter no mínimo ${TAMANHO_MINIMO_SENHA} caracteres.`);
                return;
            }
            if (novaSenha !== confirmarSenha) {
                setMensagem("A confirmação não confere com a nova senha.");
                return;
            }
        }

        setEnviando(true);
        setMensagem("");

        try {
            if (arquivoFoto) {
                const formData = new FormData();
                formData.append("foto", arquivoFoto);

                const resposta = await apiFetch("/api/perfil/foto", {
                    method: "PUT",
                    body: formData,
                });
                const dados = await resposta.json().catch(() => ({}));
                if (!resposta.ok) throw new Error(dados.erro || "Erro ao enviar a foto.");

                const novaUrl = `${dados.perfil}?v=${Date.now()}`;
                setUsuario((atual) => ({ ...atual, perfil: novaUrl }));
                window.dispatchEvent(new CustomEvent("perfil-atualizado", { detail: novaUrl }));
            }

            if (nomeMudou) {
                const dados = await enviarJSON("/api/perfil/nome", "PUT", { nome: nomeLimpo });
                setUsuario((atual) => ({ ...atual, nome: dados.usuario.nome }));
            }

            if (emailMudou) {
                const dados = await enviarJSON("/api/perfil/email-publico", "PUT", { mostrar: emailPendente });
                onEmailPublicoChange(dados.emailPublico);
            }

            if (querTrocarSenha) {
                await enviarJSON("/api/usuarios/senha", "PUT", { senhaAtual, novaSenha });
            }

            onFechar();
        } catch (erro) {
            setMensagem(erro.message);
        } finally {
            setEnviando(false);
        }
    }

    async function confirmarExclusao() {
        if (!senhaExclusao) {
            setMensagem("Digite sua senha para confirmar a exclusão.");
            return;
        }

        setEnviando(true);
        setMensagem("");

        try {
            await enviarJSON("/api/usuarios/me", "DELETE", { senha: senhaExclusao });

            salvarToken(null);
            setUsuario(null);
            onFechar();
            navigate("/");
        } catch (erro) {
            setMensagem(erro.message);
        } finally {
            setEnviando(false);
        }
    }

    function handleOverlayClick(e) {
        if (e.target === e.currentTarget && !enviando) onFechar();
    }

    const fotoExibida = previewFoto || usuario?.perfil || IMG_PERFIL_PADRAO;

    return (
        <div className="auth-overlay" onClick={handleOverlayClick}>
            <style>{cssBarraRolagem}</style>

            <div className="body-logout">
                {/* [ALTERADO] largura reduzida para 380px */}
                <main
                    className="card-logout"
                    style={{
                        width: `${LARGURA_CARTAO}px`,
                        maxWidth: "calc(100vw - 32px)",
                        position: "relative",
                        maxHeight: "90vh",
                        overflow: "hidden",
                        borderRadius: "20px",
                        padding: 0,
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <button
                        type="button"
                        onClick={onFechar}
                        disabled={enviando}
                        aria-label="Fechar"
                        style={{
                            position: "absolute",
                            top: "14px",
                            right: "16px",
                            zIndex: 1,
                            background: "none",
                            border: "none",
                            fontSize: "1.8rem",
                            lineHeight: 1,
                            cursor: "pointer",
                            color: "inherit",
                        }}
                    >
                        &times;
                    </button>

                    <div
                        className="modal-editar-perfil-conteudo"
                        style={{
                            overflowY: "auto",
                            padding: "32px 22px 24px", /* [ALTERADO] lateral de 28px para 22px */
                            minHeight: 0,
                        }}
                    >
                        <h1 className="titulo-logout" style={{ marginTop: 0, marginBottom: "20px" }}>Editar perfil</h1>

                        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                                <div style={{ position: "relative", width: "110px", height: "110px" }}>
                                    <label htmlFor="editar-foto-input" style={{ cursor: "pointer", display: "block" }} title="Trocar foto">
                                        <img
                                            src={fotoExibida}
                                            alt="Foto de perfil"
                                            style={{ width: "110px", height: "110px", borderRadius: "50%", objectFit: "cover", border: "3px solid #404040", boxSizing: "border-box" }}
                                        />
                                    </label>

                                    <label
                                        htmlFor="editar-foto-input"
                                        title="Trocar foto"
                                        style={{
                                            position: "absolute",
                                            right: "0px",
                                            bottom: "0px",
                                            width: "32px",
                                            height: "32px",
                                            borderRadius: "50%",
                                            border: "2px solid var(--azul, #43c4ff)",
                                            background: "var(--Preto, #111)",
                                            color: "var(--azul, #43c4ff)",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            cursor: "pointer",
                                        }}
                                    >
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M12 20h9" />
                                            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                        </svg>
                                    </label>
                                </div>

                                <input
                                    id="editar-foto-input"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    style={{ display: "none" }}
                                    onChange={(e) => escolherFoto(e.target.files?.[0])}
                                />
                                <span style={{ fontSize: "0.8rem", opacity: 0.7 }}>
                                    {arquivoFoto ? "Nova foto selecionada" : "Clique na foto para trocar"}
                                </span>
                            </div>

                            <div>
                                <label style={estiloRotulo} htmlFor="editar-nome">Nome</label>
                                <input
                                    id="editar-nome"
                                    type="text"
                                    value={novoNome}
                                    maxLength={150}
                                    onChange={(e) => setNovoNome(e.target.value)}
                                    style={estiloCampo}
                                />
                            </div>

                            <div>
                                <span style={estiloRotulo}>E-mail</span>
                                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                                    <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                        {usuario?.email}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setEmailPendente((atual) => !atual)}
                                        style={{
                                            padding: "6px 12px",
                                            borderRadius: "8px",
                                            border: "1px solid #888",
                                            background: emailPendente ? "var(--azul, #43c4ff)" : "var(--verde, #8cf58c)",
                                            color: "#000",
                                            cursor: "pointer",
                                            flexShrink: 0,
                                        }}
                                    >
                                        {emailPendente ? "Público" : "Privado"}
                                    </button>
                                </div>
                            </div>

                            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                <span style={estiloRotulo}>Alterar senha</span>
                                <input
                                    type="password"
                                    placeholder="Senha atual"
                                    value={senhaAtual}
                                    onChange={(e) => setSenhaAtual(e.target.value)}
                                    style={estiloCampo}
                                />
                                <input
                                    type="password"
                                    placeholder="Nova senha"
                                    value={novaSenha}
                                    onChange={(e) => setNovaSenha(e.target.value)}
                                    style={estiloCampo}
                                />
                                <input
                                    type="password"
                                    placeholder="Confirmar nova senha"
                                    value={confirmarSenha}
                                    onChange={(e) => setConfirmarSenha(e.target.value)}
                                    style={estiloCampo}
                                />
                            </div>

                            <div style={{ borderTop: "1px solid #ccc", paddingTop: "16px" }}>
                                {!confirmandoExclusao ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setConfirmandoExclusao(true);
                                            setMensagem("");
                                        }}
                                        disabled={enviando}
                                        style={{
                                            width: "100%",
                                            padding: "12px",
                                            borderRadius: "8px",
                                            border: "none",
                                            background: "#d93025",
                                            color: "#fff",
                                            fontWeight: 600,
                                            cursor: "pointer",
                                        }}
                                    >
                                        Excluir conta
                                    </button>
                                ) : (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                        <p style={{ margin: 0, fontSize: "0.9rem", color: "#d93025" }}>
                                            Isso apaga sua conta e os projetos em que você é dono. Não é possível desfazer.
                                        </p>
                                        <input
                                            type="password"
                                            placeholder="Digite sua senha para confirmar"
                                            value={senhaExclusao}
                                            onChange={(e) => setSenhaExclusao(e.target.value)}
                                            style={estiloCampo}
                                        />
                                        <div style={{ display: "flex", gap: "10px" }}>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setConfirmandoExclusao(false);
                                                    setSenhaExclusao("");
                                                    setMensagem("");
                                                }}
                                                disabled={enviando}
                                                style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "1px solid #888", background: "none", color: "inherit", cursor: "pointer" }}
                                            >
                                                Cancelar
                                            </button>
                                            <button
                                                type="button"
                                                onClick={confirmarExclusao}
                                                disabled={enviando}
                                                style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "none", background: "#d93025", color: "#fff", fontWeight: 600, cursor: "pointer" }}
                                            >
                                                {enviando ? "Excluindo..." : "Confirmar exclusão"}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {mensagem && <p className="mensagem-logout" style={{ marginTop: "12px" }}>{mensagem}</p>}

                        <button
                            type="button"
                            className="btn-confirmar-logout"
                            onClick={salvarTudo}
                            disabled={enviando}
                            style={{ width: "100%", marginTop: "12px" }}
                        >
                            {enviando ? "Salvando..." : "Salvar"}
                        </button>
                    </div>
                </main>
            </div>
        </div>
    );
}

export default EditarPerfilModal;