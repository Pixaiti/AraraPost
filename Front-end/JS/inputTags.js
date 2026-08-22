const opcoesDisponiveis = [
  { value: "pesquisa", text: "Pesquisa" },
  { value: "ensino", text: "Ensino" },
  { value: "extensao", text: "Extensão" },
  { value: "linguaPortuguesa", text: "Língua Portuguesa" },
  { value: "ingles", text: "Ingles" },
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
]

let escolhas = []
const container = document.getElementById('container-tags')

function renderizar() {
  container.innerHTML = ''

  escolhas.forEach((item, index) => {
    const badge = document.createElement('div')
    badge.className = 'tag-escolhida'
    badge.innerHTML = `
      <span>${item.text}</span>
      <span class="btn-remover" onclick="removerItem(${index})">&times</span>
    `
    container.appendChild(badge)
  })

  if (escolhas.length < 5) {
    const select = document.createElement('select')
    select.className = 'select'

    const placeholder = document.createElement('option')
    placeholder.value = ""
    placeholder.textContent = `Escolha a ${escolhas.length + 1}ª opção...`
    placeholder.disabled = true
    placeholder.selected = true
    select.appendChild(placeholder)

    const opcoesFiltradas = opcoesDisponiveis.filter(
      opt => !escolhas.some(e => e.value === opt.value)
    )

    opcoesFiltradas.forEach(opt => {
      const option = document.createElement('option')
      option.value = opt.value
      option.textContent = opt.text
      select.appendChild(option)
    })

    select.addEventListener('change', (e) => {
      const valor = e.target.value
      const objetoEscolhido = opcoesDisponiveis.find(o => o.value === valor)
      if (objetoEscolhido) {
        escolhas.push(objetoEscolhido)
        renderizar()
      }
    })

    container.appendChild(select)
  }
}

function removerItem(index) {
  escolhas.splice(index, 1)
  renderizar()
}

renderizar()