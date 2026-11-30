
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../config/api";

const TIPOS_IMAGEM = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const TAMANHO_MAXIMO = 5 * 1024 * 1024;

function urlValida(texto) {
    try {
        const url = new URL(texto);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch (_) {
        return false;
    }
}

function CriarProjetoContent() {
    const navigate = useNavigate();

    const [titulo, setTitulo] = useState("");
    const [tipo, setTipo] = useState("");
    const [descricao, setDescricao] = useState("");
    const [estagio, setEstagio] = useState("");
    const [escolhas, setEscolhas] = useState([]);
    const [arquivoCapa, setArquivoCapa] = useState(null);
    const [previewCapa, setPreviewCapa] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [mensagem, setMensagem] = useState("");
    const [links, setLinks] = useState([]);

    const opcoesDisponiveis = [
        { value: "pesquisa", text: "Pesquisa" },
        { value: "ensino", text: "Ensino" },
        { value: "extensao", text: "Extensão" },
        { value: "linguaPortuguesa", text: "Língua Portuguesa" },
        { value: "ingles", text: "Inglês" },
        { value: "espanhol", text: "Espanhol" },
        { value: "artes", text: "Artes" },
        { value: "edFisica", text: "Ed Física" },
        { value: "sociologia", text: "Sociologia" },
        { value: "historia", text: "História" },
        { value: "geografia", text: "Geografia" },
        { value: "matematica", text: "Matemática" },
        { value: "fisica", text: "Física" },
        { value: "quimica", text: "Química" },
        { value: "biologia", text: "Biologia" }
    ];

    useEffect(() => {
        return () => {
            if (previewCapa) URL.revokeObjectURL(previewCapa);
        };
    }, [previewCapa]);

    // Selecionar imagem de capa
    const selecionarCapa = (file) => {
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
        setArquivoCapa(file);
        setPreviewCapa(URL.createObjectURL(file));
    };

    const handleCapaChange = (e) => {
        selecionarCapa(e.target.files && e.target.files[0]);
        e.target.value = "";
    };

    const handleCapaDrop = (e) => {
        e.preventDefault();
        selecionarCapa(e.dataTransfer.files && e.dataTransfer.files[0]);
    };

    // Adicionar e remover tags
    const adicionarTag = (e) => {
        const valor = e.target.value;

        const objetoEscolhido = opcoesDisponiveis.find(
            (o) => o.value === valor
        );

        if (objetoEscolhido) {
            setEscolhas((atuais) => [...atuais, objetoEscolhido]);
        }
    };

    const removerTag = (index) => {
        setEscolhas((atuais) =>
            atuais.filter((_, i) => i !== index)
        );
    };

    // Adicionar, atualizar e remover links
    const adicionarLink = () => {
        setLinks((atuais) => [
            ...atuais,
            { titulo: "", url: "" }
        ]);
    };

    const atualizarLink = (index, campo, valor) => {
        setLinks((atuais) =>
            atuais.map((link, i) =>
                i === index
                    ? { ...link, [campo]: valor }
                    : link
            )
        );
    };

    const removerLink = (index) => {
        setLinks((atuais) =>
            atuais.filter((_, i) => i !== index)
        );
    };

    // Enviar formulário
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensagem("");

        if (!titulo.trim()) {
            setMensagem("Preencha o título.");
            return;
        }

        if (!tipo || !estagio) {
            setMensagem("Escolha o tipo e o estágio do projeto.");
            return;
        }

        if (escolhas.length < 1) {
            setMensagem("Escolha pelo menos uma tag.");
            return;
        }

        // Validar os links preenchidos
        const linksPreenchidos = links.filter(
            (l) => l.titulo.trim() || l.url.trim()
        );

        for (const link of linksPreenchidos) {
            if (!link.url.trim()) {
                setMensagem("Informe a URL de todos os links.");
                return;
            }

            if (!urlValida(link.url.trim())) {
                setMensagem(
                    `Link inválido: "${link.url.trim()}". Use um endereço começando com http:// ou https://.`
                );
                return;
            }
        }

        const corpo = new FormData();

        corpo.append("tipo", tipo);
        corpo.append("estagio", estagio);
        corpo.append("titulo", titulo.trim());
        corpo.append("descricao", descricao.trim());

        corpo.append(
            "tags",
            JSON.stringify(escolhas.map((item) => item.value))
        );

        corpo.append(
            "links",
            JSON.stringify(
                linksPreenchidos.map((l) => ({
                    titulo: l.titulo.trim(),
                    url: l.url.trim()
                }))
            )
        );

        if (arquivoCapa) {
            corpo.append("capa", arquivoCapa);
        }

        setEnviando(true);

        try {
            const resposta = await apiFetch("/api/projetos", {
                method: "POST",
                body: corpo
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.erro || "Erro ao publicar o projeto."
                );
            }

            navigate("/perfil");
        } catch (erro) {
            setMensagem(erro.message);
            console.error("Erro ao criar projeto:", erro);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <main>
            <div className="wave0-projeto"></div>

            <section className="waves-projeto">
                <svg
                    className="wave1-explorar"
                    viewBox="0 0 800 120"
                    xmlns="http://www.w3.org/2000/svg"
                    preserveAspectRatio="none"
                >
                    <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
                </svg>

                <svg
                    className="wave2-explorar"
                    viewBox="0 0 800 120"
                    xmlns="http://www.w3.org/2000/svg"
                    preserveAspectRatio="none"
                >
                    <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
                </svg>

                <svg
                    className="wave3-explorar"
                    viewBox="0 0 800 120"
                    xmlns="http://www.w3.org/2000/svg"
                    preserveAspectRatio="none"
                >
                    <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
                </svg>
            </section>

            <form onSubmit={handleSubmit}>

                <section className="main-projeto-criar">

                    {/* INFORMAÇÕES PRINCIPAIS DO PROJETO */}
                    <section id="projeto-info">

                        {/* Imagem de capa */}
                        <div
                            id="input-capa-projeto"
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={handleCapaDrop}
                        >
                            {previewCapa ? (
                                <img src={previewCapa} alt="" />
                            ) : (
                                <img
                                    src="/assets/Imagens/X.webp"
                                    alt=""
                                />
                            )}

                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                id="input-capa-arquivo"
                                style={{ display: "none" }}
                                onChange={handleCapaChange}
                            />

                            <button
                                type="button"
                                id="procurar-btn"
                                onClick={() =>
                                    document
                                        .getElementById("input-capa-arquivo")
                                        .click()
                                }
                            >
                                <b>Procurar imagem nos arquivos...</b>
                            </button>

                            <p className="input-capa-projeto-text">
                                Ou arraste uma <b>imagem</b> para esta área
                            </p>
                        </div>

                        {/* Conteúdo do projeto */}
                        <section className="conteudo-projeto">

                            <ul className="titulo-tipo">

                                <li className="conteudo-lista" id="titulo">
                                    <input
                                        id="input-titulo"
                                        type="text"
                                        placeholder="Insira seu titulo aqui"
                                        value={titulo}
                                        onChange={(e) =>
                                            setTitulo(e.target.value)
                                        }
                                    />
                                </li>

                                <li className="conteudo-lista" id="tipo">
                                    <select
                                        id="input-tipo"
                                        value={tipo}
                                        onChange={(e) =>
                                            setTipo(e.target.value)
                                        }
                                    >
                                        <option value="" disabled>
                                            Escolha o tipo do seu projeto
                                        </option>

                                        <option value="pessoal">
                                            Projetos Pessoais
                                        </option>

                                        <option value="corporativo">
                                            Projetos Corporativos ou Empresariais
                                        </option>

                                        <option value="institucional">
                                            Projetos Institucionais
                                        </option>

                                        <option value="social">
                                            Projetos Sociais ou Comunitários
                                        </option>

                                        <option value="academico">
                                            Projetos Acadêmicos e de Pesquisa
                                        </option>

                                        <option value="cultural">
                                            Projetos Culturais e Artísticos
                                        </option>

                                        <option value="governamental">
                                            Projetos Governamentais ou Públicos
                                        </option>
                                    </select>
                                </li>

                            </ul>

                            <ul className="criador-descricao">

                                <li className="conteudo-lista" id="criador">
                                    <img
                                        src="/assets/Imagens/perfil.png"
                                        alt=""
                                    />
                                    <b>Por:</b>&lt;nome do usuario&gt;
                                </li>

                                <li
                                    className="conteudo-lista"
                                    id="descricao"
                                    style={{ marginBottom: "0px" }}
                                >
                                    <b>Descrição (opcional):</b>
                                </li>

                                <li>
                                    <textarea
                                        id="input-descricao"
                                        placeholder="Digite a descrição do seu projeto aqui..."
                                        value={descricao}
                                        onChange={(e) =>
                                            setDescricao(e.target.value)
                                        }
                                    ></textarea>
                                </li>

                            </ul>

                            {/* Tags e estágio */}
                            <span className="tags-estagio">

                                <div id="container-tags">

                                    {escolhas.map((item, index) => (
                                        <div
                                            className="tag-escolhida"
                                            key={item.value}
                                        >
                                            <span>{item.text}</span>

                                            <span
                                                className="btn-remover"
                                                onClick={() =>
                                                    removerTag(index)
                                                }
                                            >
                                                &times;
                                            </span>
                                        </div>
                                    ))}

                                    {escolhas.length < 5 && (
                                        <select
                                            className="select"
                                            value=""
                                            onChange={adicionarTag}
                                        >
                                            <option value="" disabled>
                                                {`Escolha a ${escolhas.length + 1}ª opção...`}
                                            </option>

                                            {opcoesDisponiveis
                                                .filter(
                                                    (opt) =>
                                                        !escolhas.some(
                                                            (e) =>
                                                                e.value === opt.value
                                                        )
                                                )
                                                .map((opt) => (
                                                    <option
                                                        key={opt.value}
                                                        value={opt.value}
                                                    >
                                                        {opt.text}
                                                    </option>
                                                ))}
                                        </select>
                                    )}

                                </div>

                                <p>
                                    <select
                                        id="input-estagio"
                                        required
                                        value={estagio}
                                        onChange={(e) =>
                                            setEstagio(e.target.value)
                                        }
                                    >
                                        <option value="" disabled>
                                            Estágio
                                        </option>

                                        <option value="Semente">
                                            Semente
                                        </option>

                                        <option value="Broto">
                                            Broto
                                        </option>

                                        <option value="Arvore">
                                            Árvore
                                        </option>
                                    </select>
                                </p>

                            </span>

                        </section>

                    </section>

                    {/* LINKS DO PROJETO - FORA DAS DUAS COLUNAS */}
                    <section
                        className="links-projeto"
                        aria-labelledby="links-projeto-titulo"
                    >

                        <div className="links-projeto-cabecalho">
                            <h3 id="links-projeto-titulo">
                                Links do projeto
                            </h3>

                            <p>
                                Compartilhe repositórios, documentos ou páginas
                                relacionadas ao projeto.
                            </p>
                        </div>

                        {links.length > 0 && (
                            <ul className="links-projeto-lista">

                                {links.map((link, index) => (
                                    <li
                                        className="link-projeto-item"
                                        key={index}
                                    >

                                        <div className="link-projeto-item-topo">

                                            <div className="link-projeto-identificacao">
                                                <span className="link-projeto-numero">
                                                    {index + 1}
                                                </span>

                                                <strong>
                                                    Link {index + 1}
                                                </strong>
                                            </div>

                                            <button
                                                type="button"
                                                className="link-projeto-remover"
                                                onClick={() =>
                                                    removerLink(index)
                                                }
                                                aria-label={`Remover link ${index + 1}`}
                                            >
                                                <span aria-hidden="true">
                                                    ×
                                                </span>
                                                Remover
                                            </button>

                                        </div>

                                        <div className="link-projeto-campos">

                                            <div className="link-projeto-campo">
                                                <label htmlFor={`titulo-link-${index}`}>
                                                    Nome do link
                                                </label>

                                                <input
                                                    id={`titulo-link-${index}`}
                                                    type="text"
                                                    placeholder="Ex.: Repositório no GitHub"
                                                    value={link.titulo}
                                                    onChange={(e) =>
                                                        atualizarLink(
                                                            index,
                                                            "titulo",
                                                            e.target.value
                                                        )
                                                    }
                                                />
                                            </div>

                                            <div className="link-projeto-campo">
                                                <label htmlFor={`url-link-${index}`}>
                                                    Endereço (URL)
                                                </label>

                                                <input
                                                    id={`url-link-${index}`}
                                                    type="url"
                                                    placeholder="https://..."
                                                    value={link.url}
                                                    onChange={(e) =>
                                                        atualizarLink(
                                                            index,
                                                            "url",
                                                            e.target.value
                                                        )
                                                    }
                                                />
                                            </div>

                                        </div>

                                    </li>
                                ))}

                            </ul>
                        )}

                        <button
                            type="button"
                            className="link-projeto-adicionar"
                            onClick={adicionarLink}
                        >
                            <span aria-hidden="true">+</span>
                            Adicionar link
                        </button>

                    </section>

                </section>

                {mensagem && (
                    <p style={{ color: "red" }}>
                        {mensagem}
                    </p>
                )}

                <button
                    type="submit"
                    id="publicar-btn"
                    style={{
                        marginTop: "28px",
                        position: "static",
                        display: "block",
                        marginLeft: "auto",
                        marginRight: "auto"
                    }}
                    disabled={enviando}
                >
                    <b>
                        {enviando ? "Publicando..." : "Publicar projeto"}
                    </b>
                </button>

            </form>
        </main>
    );
}

export default CriarProjetoContent;
