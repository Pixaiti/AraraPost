// Dados de demonstração (sem backend ainda).
// Quando a API estiver pronta, troque por um fetch usando o id da URL.
const projetosDemo = [
    {
        idProjeto: 1,
        titulo: "Radar de Voos com Composição de Objetos",
        autor: "joao.dev",
        descricao: "Um estudo prático de composição de objetos em JavaScript: um Aeroporto guarda uma lista de Voos e sabe adicionar e buscar aeronaves no radar.",
        dataPublicacao: "10/05/2026",
        numeroVizualizacoes: 128,
        numeroCurtidas: 24,
        tags: ["javascript", "poo", "estudo"],
        capa: "../Wireframes/X.webp",
        recursos: [
            { titulo: "Repositório", url: "#" },
            { titulo: "Demo online", url: "#" },
            { titulo: "Documentação", url: "#" },
        ],
    },
    {
        idProjeto: 2,
        titulo: "AraraPost — Rede social de projetos",
        autor: "ana.codes",
        descricao: "Interface para compartilhamento de projetos criativos, com feed de destaques, exploração por carrossel e perfis de usuário.",
        dataPublicacao: "02/06/2026",
        numeroVizualizacoes: 342,
        numeroCurtidas: 58,
        tags: ["front-end", "ui/ux"],
        capa: "../Wireframes/X.webp",
        recursos: [
            { titulo: "Repositório", url: "#" },
            { titulo: "Figma", url: "#" },
        ],
    },
];

document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get('id')) || 1;
    const projeto = projetosDemo.find(p => p.idProjeto === id) || projetosDemo[0];

    document.title = `AraraPost - ${projeto.titulo}`;
    document.getElementById('projetoCapa').src = projeto.capa;
    document.getElementById('projetoTitulo').textContent = projeto.titulo;
    document.getElementById('projetoAutor').textContent = projeto.autor;
    document.getElementById('projetoData').textContent = `· ${projeto.dataPublicacao}`;
    document.getElementById('projetoDescricao').textContent = projeto.descricao;
    document.getElementById('projetoViews').textContent = projeto.numeroVizualizacoes;
    document.getElementById('projetoCurtidas').textContent = projeto.numeroCurtidas;

    const tagsEl = document.getElementById('projetoTags');
    tagsEl.innerHTML = projeto.tags.map(tag => `<span class="tag-pill">${tag}</span>`).join('');

    const recursosEl = document.getElementById('projetoRecursos');
    recursosEl.innerHTML = projeto.recursos.map(r => `
        <a class="recurso-card" href="${r.url}">
            <span>${r.titulo}</span>
        </a>
    `).join('');

    // Curtir (só visual por enquanto, sem backend)
    const btnCurtir = document.getElementById('btnCurtir');
    let curtido = false;
    btnCurtir.addEventListener('click', () => {
        curtido = !curtido;
        btnCurtir.classList.toggle('ativo', curtido);
        const contador = document.getElementById('projetoCurtidas');
        contador.textContent = Number(contador.textContent) + (curtido ? 1 : -1);
    });

    document.getElementById('btnCompartilhar').addEventListener('click', () => {
        const url = window.location.href;
        if (navigator.share) {
            navigator.share({ title: projeto.titulo, url });
        } else {
            navigator.clipboard.writeText(url);
            alert('Link copiado!');
        }
    });

    // Projetos parecidos (todos, exceto o atual)
    const wrapper = document.getElementById('projetos-gooners-relacionados');
    const relacionados = projetosDemo.filter(p => p.idProjeto !== projeto.idProjeto);
    wrapper.innerHTML = relacionados.map(p => `
        <div class="swiper-slide" data-project-id="${p.idProjeto}">
            <img src="${p.capa}" alt="">
        </div>
    `).join('');

    wrapper.querySelectorAll('.swiper-slide').forEach(slide => {
        slide.style.cursor = 'pointer';
        slide.addEventListener('click', () => {
            window.location.href = `verProjeto.html?id=${slide.dataset.projectId}`;
        });
    });
});