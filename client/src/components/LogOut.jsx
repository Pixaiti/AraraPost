import { useState } from "react";

function Logout({ onLogoutSuccess, onCancel }) {
    const [carregando, setCarregando] = useState(false);
    const [mensagem, setMensagem] = useState("");

    async function handleLogout() {
        setCarregando(true);
        setMensagem("");

        try {
            const resposta = await fetch(process.env.API_PUBLIC_URL || "http://localhost:3000/api/usuarios/logout", {
                method: "POST",
                credentials: "include",
            });

            if (!resposta.ok) {
                const dados = await resposta.json().catch(() => ({}));
                throw new Error(dados.erro || "Erro ao sair da conta.");
            }

            setMensagem("Você saiu da sua conta com sucesso.");
            if (onLogoutSuccess) {
                onLogoutSuccess();
            }
        } catch (erro) {
            setMensagem(erro.message);
            console.error("Erro no logout:", erro);
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="body-logout">
            <main className="card-logout">
                <h1 className="titulo-logout">Sair da conta</h1>
                <p className="texto-logout">
                    Tem certeza de que deseja encerrar sua sessão no AraraPost?
                </p>

                <div className="acoes-logout">
                    <button
                        className="btn-cancelar-logout"
                        onClick={onCancel}
                        disabled={carregando}
                    >
                        Voltar
                    </button>

                    <button
                        className="btn-confirmar-logout"
                        onClick={handleLogout}
                        disabled={carregando}
                    >
                        {carregando ? "Saindo..." : "Sair"}
                    </button>
                </div>

                {mensagem && <p className="mensagem-logout">{mensagem}</p>}
            </main>
        </div>
    );
}

export default Logout;