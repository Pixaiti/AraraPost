import { useState, useEffect, useRef } from "react";

const API_FOTO = process.env.API_PUBLIC_URL || "http://localhost:3000/api/perfil/foto";
const TIPOS_IMAGEM = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const TAMANHO_MAXIMO = 5 * 1024 * 1024; // 5 MB (mesmo limite do back-end)

// Card para trocar a foto de perfil: escolhe a imagem, mostra a prévia e envia ao back-end
function AlterarFotoModal({ fotoAtual, onClose, onSucesso }) {
    const [arquivo, setArquivo] = useState(null);
    const [preview, setPreview] = useState(null);
    const [mensagem, setMensagem] = useState("");
    const [enviando, setEnviando] = useState(false);
    const inputRef = useRef(null);

    // Libera da memória a pré-visualização anterior
    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
    }, [preview]);

    const handleOverlayClick = (e) => {
        // Só fecha se o clique foi no fundo escuro, e não durante o envio
        if (e.target === e.currentTarget && !enviando) {
            onClose();
        }
    };

    const handleEscolher = (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = ""; // permite escolher o mesmo arquivo de novo
        if (!file) return;

        if (!TIPOS_IMAGEM.includes(file.type)) {
            setMensagem("Escolha uma imagem JPG, PNG, WEBP ou GIF.");
            return;
        }
        if (file.size > TAMANHO_MAXIMO) {
            setMensagem("A imagem deve ter no máximo 5 MB.");
            return;
        }

        setMensagem("");
        setArquivo(file);
        setPreview(URL.createObjectURL(file));
    };

    async function handleSalvar() {
        if (!arquivo) {
            setMensagem("Escolha uma imagem primeiro.");
            return;
        }

        setEnviando(true);
        setMensagem("");

        try {
            const corpo = new FormData();
            corpo.append("foto", arquivo);

            const resposta = await fetch(API_FOTO, {
                method: "PUT",
                credentials: "include",
                body: corpo // sem "Content-Type": o navegador define o multipart
            });

            const dados = await resposta.json().catch(() => ({}));

            if (!resposta.ok) {
                throw new Error(dados.erro || "Não foi possível atualizar a foto.");
            }

            onSucesso(dados.perfil); // URL criada pelo back-end e salva no banco
            onClose();
        } catch (erro) {
            setMensagem(erro.message);
            console.error("Erro ao atualizar foto:", erro);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div className="auth-overlay" onClick={handleOverlayClick}>
            <main className="foto-card">
                <h1 className="foto-card-titulo">Alterar foto de perfil</h1>

                <img
                    className="foto-card-preview"
                    src={preview || fotoAtual}
                    alt="Foto de perfil"
                />

                <input
                    ref={inputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    style={{ display: "none" }}
                    onChange={handleEscolher}
                />

                <button
                    type="button"
                    className="foto-card-escolher"
                    onClick={() => inputRef.current && inputRef.current.click()}
                    disabled={enviando}
                >
                    Escolher imagem...
                </button>

                {mensagem && <p className="foto-card-mensagem">{mensagem}</p>}

                <div className="foto-card-acoes">
                    <button
                        type="button"
                        className="foto-card-cancelar"
                        onClick={onClose}
                        disabled={enviando}
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        className="foto-card-salvar"
                        onClick={handleSalvar}
                        disabled={enviando || !arquivo}
                    >
                        {enviando ? "Salvando..." : "Salvar"}
                    </button>
                </div>
            </main>
        </div>
    );
}

export default AlterarFotoModal;
