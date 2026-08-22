class projeto {
    constructor(idProjeto, tipo, estagio, dataPublicacao, dataAtualizacao, numeroVizualizacoes, numeroCurtidas, situacaoProjeto, titulo, descricao, capa, indexCapa) {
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

let novoProjeto = new projeto(
    1,
    'Projeto Institucional',
    'Árvore',
    '22/08/2026',
    '22/08/2026',
    '413',
    '314',
    'Ativo',
    'Merdassauro',
    'Em certo dia em uma chamada eu fui iluminado pela criatividade enquanto falavamos sobre dinossauros. Nesse dia eu lembrei da existência de uma espécie chamada "Mosassauros" ou algo do tipo, esse ser tem um formato similar a um cocô flutuante. Eu falei para meus amigos "Meu dinossauro favorito é o merdassauro". Eles ficaram ligeiramente confusos. Eu abri o aplicativo "Paint" e então adicionei um titulo à imagem, "Merdassauro".',
    "../Wireframes/MERDASSAURO.png",
    "./Front-end/Wireframes/MERDASSAURO.png"
)

listaProjetosGooners1.push(novoProjeto)
listaProjetosGooners2.push(novoProjeto)
listaProjetosRecomendados.push(novoProjeto)
listaMeusProjetos.push(novoProjeto)
listaProjetosCurtidos.push(novoProjeto)
listaProjetosDestaque.push(novoProjeto)

for (let i = 2; i <= 10; i++) {
    novoProjeto = new projeto(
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

listaProjetosGooners1.forEach(projeto => {
    htmlGooners1 += `
        <div class="swiper-slide" data-project-id="${projeto.idProjeto}">
            <div class="views-curtidas">
                <a href="./vizualizarProjeto.html">
                    <img src="${projeto.capa}" alt="">
                    <div class="info-overlay">
                        <div class="view-item">
                            <span>👀${projeto.numeroVizualizacoes}</span>
                        </div>
                        <div class="like-item">
                            <span>❤️${projeto.numeroCurtidas}</span>
                        </div>
                    </div>
                </a>
            </div>
        </div>
    `
})

listaProjetosGooners2.forEach(projeto => {
    htmlGooners2 += `
        <div class="swiper-slide" data-project-id="${projeto.idProjeto}">
            <div class="views-curtidas">
                <a href="./vizualizarProjeto.html">
                    <img src="${projeto.capa}" alt="">
                    <div class="info-overlay">
                        <div class="view-item">
                            <span>👀${projeto.numeroVizualizacoes}</span>
                        </div>
                        <div class="like-item">
                            <span>❤️${projeto.numeroCurtidas}</span>
                        </div>
                    </div>
                </a>
            </div>
        </div>
    `
})

listaMeusProjetos.forEach(projeto => {
    htmlMeusProjetos += `
        <div class="swiper-slide" data-project-id="${projeto.idProjeto}">
            <div class="views-curtidas">
                <a href="./vizualizarProjeto.html">
                    <img src="${projeto.capa}" alt="">
                    <div class="info-overlay">
                        <div class="view-item">
                            <span>👀${projeto.numeroVizualizacoes}</span>
                        </div>
                        <div class="like-item">
                            <span>❤️${projeto.numeroCurtidas}</span>
                        </div>
                    </div>
                </a>
            </div>
        </div>
        `
})

listaProjetosCurtidos.forEach(projeto => {
    htmlCurtidos += `
        <div class="swiper-slide" data-project-id="${projeto.idProjeto}">
            <div class="views-curtidas">
                <a href="./vizualizarProjeto.html">
                    <img src="${projeto.capa}" alt="">
                    <div class="info-overlay">
                        <div class="view-item">
                            <span>👀${projeto.numeroVizualizacoes}</span>
                        </div>
                        <div class="like-item">
                            <span>❤️${projeto.numeroCurtidas}</span>
                        </div>
                    </div>
                </a>
            </div>
        </div>
        `
})

listaProjetosRecomendados.forEach(projeto => {
    htmlRecomendados += `
        <div class="swiper-slide" data-project-id="${projeto.idProjeto}">
            <div class="views-curtidas">
                <a href="./Front-end/HTML/vizualizarProjeto.html">
                    <img src="${projeto.indexCapa}" alt="">
                    <div class="info-overlay">
                        <div class="view-item">
                            <span>👀${projeto.numeroVizualizacoes}</span>
                        </div>
                        <div class="like-item">
                            <span>❤️${projeto.numeroCurtidas}</span>
                        </div>
                    </div>
                </a>
            </div>
        </div>
    `
})

listaProjetosDestaque.forEach(projeto => {
    htmlDestaque += `
        <div class="swiper-slide" data-project-id="${projeto.idProjeto}">
            <div class="views-curtidas">
                <a href="./Front-end/HTML/vizualizarProjeto.html">
                    <img src="${projeto.indexCapa}" alt="">
                    <div class="info-overlay">
                        <div class="view-item">
                            <span>👀${projeto.numeroVizualizacoes}</span>
                        </div>
                        <div class="like-item">
                            <span>❤️${projeto.numeroCurtidas}</span>
                        </div>
                    </div>
                </a>
            </div>
        </div>
        `
})

if (projetosGooners1) projetosGooners1.innerHTML = htmlGooners1
if (projetosGooners2) projetosGooners2.innerHTML = htmlGooners2
if (projetosRecomendados) projetosRecomendados.innerHTML = htmlRecomendados
if (projetosDestaque) projetosDestaque.innerHTML = htmlDestaque
if (projetosCurtidos) projetosCurtidos.innerHTML = htmlCurtidos
if (meusProjetos) meusProjetos.innerHTML = htmlMeusProjetos