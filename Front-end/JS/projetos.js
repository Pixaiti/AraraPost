class projeto {
    constructor(idProjeto, tipo, estagio, dataPublicacao, dataAtualizacao, numeroVizualizacoes, numeroCurtidas, situacaoProjeto, titulo, descricao, capa, indexCapa){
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
        this.indexCapa = indexCapa
    }
}

const projetosGooners1 = document.getElementById("projetos-gooners1")
const projetosGooners2 = document.getElementById("projetos-gooners2")
const projetosDestaque = document.getElementById("projetos-destaque")
const projetosRecomendados = document.getElementById("projetos-recomendados")
const meusProjetos = document.getElementById("meus-projetos")
const projetosCurtidos = document.getElementById("projetos-curtidos")

const listaProjetosGooners1 = []
const listaProjetosGooners2 = []
const listaProjetosDestaque = []
const listaProjetosRecomendados = []
const listaMeusProjetos = []
const listaProjetosCurtidos = []

let htmlGooners1 = ""
let htmlGooners2 = ""
let htmlDestaque = ""
let htmlRecomendados = ""
let htmlMeusProjetos = ""
let htmlCurtidos = ""

for (let i = 1; i <= 10; i++) {
    const novoProjeto = new projeto(
        i, i, i, i, i, i, i, i, i, i, "../Wireframes/X.webp", "./Front-end/Wireframes/X.webp"
    )

    listaProjetosGooners1.push(novoProjeto)
    listaProjetosGooners2.push(novoProjeto)
    listaProjetosRecomendados.push(novoProjeto)
    listaMeusProjetos.push(novoProjeto)
    listaProjetosCurtidos.push(novoProjeto)
    if (i <= 3) {
        listaProjetosDestaque.push(novoProjeto)
    }
}

listaProjetosGooners1.forEach(projeto =>{
    htmlGooners1 += `
        <div class="swiper-slide" data-project-id="${projeto.idProjeto}"><a href="./vizualizarProjeto.html"><img src="${projeto.capa}" alt=""></a></div>
    `
})

listaProjetosGooners2.forEach(projeto => {
    htmlGooners2 += `
        <div class="swiper-slide" data-project-id="${projeto.idProjeto}"><a href="./vizualizarProjeto.html"><img src="${projeto.capa}" alt=""></a></div>
    `
})

listaMeusProjetos.forEach(projeto => {
    htmlMeusProjetos += `
        <div class="swiper-slide" data-project-id="${projeto.idProjeto}"><a href="./vizualizarProjeto.html"><img src="${projeto.capa}" alt=""></a></div>
    `
})

listaProjetosCurtidos.forEach(projeto => {
    htmlCurtidos += `
        <div class="swiper-slide" data-project-id="${projeto.idProjeto}"><a href="./vizualizarProjeto.html"><img src="${projeto.capa}" alt=""></a></div>
    `
})

listaProjetosRecomendados.forEach(projeto => {
    htmlRecomendados += `
        <div class="swiper-slide" data-project-id="${projeto.idProjeto}"><a href="./Front-end/HTML/vizualizarProjeto.html"><img src="${projeto.indexCapa}" alt=""></a></div>
    `
})

listaProjetosDestaque.forEach(projeto =>{
    htmlDestaque += `
        <div class="swiper-slide destaque${projeto.idProjeto}" data-project-id="${projeto.idProjeto}"><a href="./Front-end/HTML/vizualizarProjeto.html"><img src="${projeto.indexCapa}" alt=""></a></div>
    `
})

if (projetosGooners1) projetosGooners1.innerHTML = htmlGooners1
if (projetosGooners2) projetosGooners2.innerHTML = htmlGooners2
if (projetosRecomendados) projetosRecomendados.innerHTML = htmlRecomendados
if (projetosDestaque) projetosDestaque.innerHTML = htmlDestaque
if (projetosCurtidos) projetosCurtidos.innerHTML = htmlCurtidos
if (meusProjetos) meusProjetos.innerHTML = htmlMeusProjetos