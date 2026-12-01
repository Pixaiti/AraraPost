import { Link } from "react-router-dom";
import { Heart, Eye } from "lucide-react";

const AVATAR_PADRAO = "/assets/Imagens/perfil.png";
const CAPA_PADRAO = "/assets/Imagens/X.webp";

function CardProjeto({ projeto }) {
    return (
        <div className="card-projeto">
            <Link to={`/vizualizarProjeto/${projeto.idProjeto}`} className="card-projeto-capa">
                <img src={projeto.indexCapa || CAPA_PADRAO} alt="" />
                <div className="info-overlay">
                    <div className="view-item">
                        <span><Eye className="numero-interacoes" />{projeto.numeroVizualizacoes}</span>
                    </div>
                    <div className="like-item">
                        <span><Heart className="numero-interacoes" />{projeto.numeroCurtidas}</span>
                    </div>
                </div>
            </Link>

            <div className="card-projeto-rodape">
                <img
                    className="card-projeto-avatar"
                    src={projeto.autorPerfil || AVATAR_PADRAO}
                    alt=""
                />
                {/* [ALTERADO] removido o texto "//teste" que aparecia na tela */}
                <div className="card-projeto-textos">
                    <span className="card-projeto-titulo">{projeto.titulo}</span>

                    {/* [ALTERADO] nome do autor vira link para o perfil dele, se houver autorId */}
                    {projeto.autorId ? (
                        <Link
                            to={`/perfil/${projeto.autorId}`}
                            className="card-projeto-autor"
                            style={{ color: "inherit", textDecoration: "none" }} // [NOVO] mantém a cor do card
                        >
                            {projeto.autor || "Desconhecido"}
                        </Link>
                    ) : (
                        <span className="card-projeto-autor">{projeto.autor || "Desconhecido"}</span>
                    )}
                </div>
            </div>
        </div>
    );
}

export default CardProjeto;