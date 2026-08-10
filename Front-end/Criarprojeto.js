document.addEventListener('DOMContentLoaded', () => {

    // ---- Preview da capa ----
    const inputCapa = document.getElementById('projetoCapaInput');
    const previewCapa = document.getElementById('projetoCapaPreview');
    const placeholderCapa = document.getElementById('projetoCapaPlaceholder');

    if (inputCapa && previewCapa) {
        inputCapa.addEventListener('change', () => {
            const file = inputCapa.files && inputCapa.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (e) => {
                previewCapa.style.backgroundImage = `url(${e.target.result})`;
                previewCapa.classList.add('tem-imagem');
                if (placeholderCapa) placeholderCapa.classList.add('visually-hidden');
            };
            reader.readAsDataURL(file);
        });
    }

    // ---- Adicionar/remover campos de link ----
    const listaLinks = document.getElementById('projetoLinksList');
    const btnAddLink = document.getElementById('projetoAddLinkBtn');

    function ligarRemoverLink(botao) {
        botao.onclick = () => botao.closest('.link-row').remove();
    }

    if (listaLinks) {
        listaLinks.querySelectorAll('.remove-link-btn').forEach(ligarRemoverLink);
    }

    if (listaLinks && btnAddLink) {
        btnAddLink.addEventListener('click', () => {
            const linha = document.createElement('li');
            linha.className = 'link-row';
            linha.innerHTML = `
                <input type="url" placeholder="https://...">
                <button type="button" class="remove-link-btn" aria-label="Remover link">×</button>
            `;
            ligarRemoverLink(linha.querySelector('.remove-link-btn'));
            listaLinks.appendChild(linha);
        });
    }

    // ---- Envio do formulário (demonstração, sem backend ainda) ----
    const form = document.getElementById('formCriarProjeto');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const titulo = document.getElementById('projeto-titulo-input').value.trim();
            const descricao = document.getElementById('projeto-descricao-input').value.trim();
            const tags = document.getElementById('projeto-tags-input').value
                .split(',')
                .map(t => t.trim())
                .filter(Boolean);
            const links = Array.from(listaLinks.querySelectorAll('input[type="url"]'))
                .map(input => input.value.trim())
                .filter(Boolean);

            if (!titulo || !descricao) return;

            // Sem API ainda: só simula a publicação.
            console.log('Novo projeto (demo):', { titulo, descricao, tags, links });
            alert('Projeto publicado! (demonstração — ainda sem backend conectado)');
            window.location.href = 'explorar.html';
        });
    }
});