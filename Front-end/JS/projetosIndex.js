class projeto {
    constructor(idProjeto, tipo, estagio, dataPublicacao, dataAtualizacao, numeroVizualizacoes, numeroCurtidas, situacaoProjeto, titulo, descricao, capa){
        this.idProjeto = idProjeto
        this.tipo = tipo
        this.estagio = estagio
        this.dataPublicacao = dataPublicacao
        this.dataAtualizacao = dataAtualizacao
        this.numeroVizualizacoes = numeroVizualizacoes
        this.numeroCurtidas = numeroCurtidas
        this.situacaoProjeto = situacaoProjeto
        this.titulo = titulo
        this.descricao = descricao
        this.capa = capa
    }
}

const projetoTeste1 = new projeto(
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    "./Front-end/Wireframes/X.webp"
)

const projetoTeste2 = new projeto(
    2,
    2,
    2,
    2,
    2,
    2,
    2,
    2,
    2,
    2,
    "./Front-end/Wireframes/X.webp"
)

const projetoTeste3 = new projeto(
    3,
    3,
    3,
    3,
    3,
    3,
    3,
    3,
    3,
    3,
    "./Front-end/Wireframes/X.webp"
)

const projetoTeste4 = new projeto(
    4,
    4,
    4,
    4,
    4,
    4,
    4,
    4,
    4,
    4,
    "./Front-end/Wireframes/X.webp"
)

const projetoTeste5 = new projeto(
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    5,
    "./Front-end/Wireframes/X.webp"
)

const projetoTeste6 = new projeto(
    6,
    6,
    6,
    6,
    6,
    6,
    6,
    6,
    6,
    6,
    "./Front-end/Wireframes/X.webp"
)

const projetoTeste7 = new projeto(
    7,
    7,
    7,
    7,
    7,
    7,
    7,
    7,
    7,
    7,
    "./Front-end/Wireframes/X.webp"
)

const projetoTeste8 = new projeto(
    8,
    8,
    8,
    8,
    8,
    8,
    8,
    8,
    8,
    8,
    "./Front-end/Wireframes/X.webp"
)

const projetoTeste9 = new projeto(
    9,
    9,
    9,
    9,
    9,
    9,
    9,
    9,
    9,
    9,
    "./Front-end/Wireframes/X.webp"
)

const projetoTeste10 = new projeto(
    10,
    10,
    10,
    10,
    10,
    10,
    10,
    10,
    10,
    10,
    "./Front-end/Wireframes/X.webp"
)

const projetosDestaque = document.getElementById("projetos-destaque")
const projetosRecomendados = document.getElementById("projetos-recomendados")
const listaProjetosDestaque = []
const listaProjetosRecomendados = []
let htmlDestaque = ""
let htmlRecomendados = ""

listaProjetosDestaque.push(projetoTeste1)
listaProjetosDestaque.push(projetoTeste2)
listaProjetosDestaque.push(projetoTeste3)

listaProjetosRecomendados.push(projetoTeste1)
listaProjetosRecomendados.push(projetoTeste2)
listaProjetosRecomendados.push(projetoTeste3)
listaProjetosRecomendados.push(projetoTeste4)
listaProjetosRecomendados.push(projetoTeste5)
listaProjetosRecomendados.push(projetoTeste6)
listaProjetosRecomendados.push(projetoTeste7)
listaProjetosRecomendados.push(projetoTeste8)
listaProjetosRecomendados.push(projetoTeste9)
listaProjetosRecomendados.push(projetoTeste10)


listaProjetosDestaque.forEach(projeto =>{
    htmlDestaque += `
        <div class="swiper-slide destaque${projeto.idProjeto}" data-project-id="${projeto.idProjeto}"><img src="${projeto.capa}" alt=""></div>
    `
})

listaProjetosRecomendados.forEach(projeto => {
    htmlRecomendados += `
        <div class="swiper-slide" data-project-id="${projeto.idProjeto}"><img src="${projeto.capa}" alt=""></div>
    `
})

projetosDestaque.innerHTML = htmlDestaque
projetosRecomendados.innerHTML = htmlRecomendados

// Clicar em um card leva para a página do projeto.
document.querySelectorAll('#projetos-destaque .swiper-slide, #projetos-recomendados .swiper-slide').forEach(slide => {
    slide.style.cursor = 'pointer'
    slide.addEventListener('click', () => {
        window.location.href = `verProjeto.html?id=${slide.dataset.projectId}`
    })
})