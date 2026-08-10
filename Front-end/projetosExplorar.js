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
    "../Wireframes/X.webp"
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
    "../Wireframes/X.webp"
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
    "../Wireframes/X.webp"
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
    "../Wireframes/X.webp"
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
    "../Wireframes/X.webp"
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
    "../Wireframes/X.webp"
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
    "../Wireframes/X.webp"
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
    "../Wireframes/X.webp"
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
    "../Wireframes/X.webp"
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
    "../Wireframes/X.webp"
)

const projetosGooners1 = document.getElementById("projetos-gooners1")
const projetosGooners2 = document.getElementById("projetos-gooners2")
const listaProjetosGooners1 = []
const listaProjetosGooners2 = []
let htmlGooners1 = ""
let htmlGooners2 = ""

listaProjetosGooners1.push(projetoTeste1)
listaProjetosGooners1.push(projetoTeste2)
listaProjetosGooners1.push(projetoTeste3)
listaProjetosGooners1.push(projetoTeste4)
listaProjetosGooners1.push(projetoTeste5)
listaProjetosGooners1.push(projetoTeste6)
listaProjetosGooners1.push(projetoTeste7)
listaProjetosGooners1.push(projetoTeste8)
listaProjetosGooners1.push(projetoTeste9)
listaProjetosGooners1.push(projetoTeste10)

listaProjetosGooners2.push(projetoTeste1)
listaProjetosGooners2.push(projetoTeste2)
listaProjetosGooners2.push(projetoTeste3)
listaProjetosGooners2.push(projetoTeste4)
listaProjetosGooners2.push(projetoTeste5)
listaProjetosGooners2.push(projetoTeste6)
listaProjetosGooners2.push(projetoTeste7)
listaProjetosGooners2.push(projetoTeste8)
listaProjetosGooners2.push(projetoTeste9)
listaProjetosGooners2.push(projetoTeste10)


listaProjetosGooners1.forEach(projeto =>{
    htmlGooners1 += `
        <div class="swiper-slide" data-project-id="${projeto.idProjeto}"><img src="${projeto.capa}" alt=""></div>
    `
})

listaProjetosGooners2.forEach(projeto => {
    htmlGooners2 += `
        <div class="swiper-slide" data-project-id="${projeto.idProjeto}"><img src="${projeto.capa}" alt=""></div>
    `
})

projetosGooners1.innerHTML = htmlGooners1
projetosGooners2.innerHTML = htmlGooners2

// Clicar em um card leva para a página do projeto.
document.querySelectorAll('#projetos-gooners1 .swiper-slide, #projetos-gooners2 .swiper-slide').forEach(slide => {
    slide.style.cursor = 'pointer'
    slide.addEventListener('click', () => {
        window.location.href = `verProjeto.html?id=${slide.dataset.projectId}`
    })
})