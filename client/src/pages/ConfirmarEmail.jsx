import { Link, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import '../App.css'

const RESULTADOS = {
  ok: {
    icone: '✓',
    classe: 'confirmacao-ok',
    titulo: 'E-mail confirmado!',
    texto: 'Sua conta está ativa. Agora é só entrar e começar a publicar seus projetos.',
    botao: 'Ir para o início',
  },
  expirado: {
    icone: '!',
    classe: 'confirmacao-erro',
    titulo: 'Link expirado ou já usado',
    texto: 'Entre com sua conta e peça um novo e-mail de confirmação na tela de login.',
    botao: 'Voltar para o início',
  },
  invalido: {
    icone: '!',
    classe: 'confirmacao-erro',
    titulo: 'Link inválido',
    texto: 'Este link de confirmação não é válido. Copie o endereço completo do e-mail.',
    botao: 'Voltar para o início',
  },
  erro: {
    icone: '!',
    classe: 'confirmacao-erro',
    titulo: 'Algo deu errado',
    texto: 'Não foi possível confirmar agora. Tente novamente em alguns instantes.',
    botao: 'Voltar para o início',
  },
};

export default function ConfirmarEmail() {
  const [params] = useSearchParams();
  const resultado = RESULTADOS[params.get('status')] || RESULTADOS.invalido;

  return (
    <>
    <Header />
    <main className="main-explorar">
      <div className="wave0-explorar"></div>

      <section className="waves">
        <svg className="wave1-explorar" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
        </svg>

        <svg className="wave2-explorar" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
        </svg>

        <svg className="wave3-explorar" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
        </svg>
      </section>

      <section className="conteudo-404">
        <div className={`confirmacao-icone ${resultado.classe}`} aria-hidden="true">{resultado.icone}</div>
        <h1 className="confirmacao-titulo">{resultado.titulo}</h1>
        <p id="texto-404">{resultado.texto}</p>
        <Link to="/">
          <button className="cadastro" id="voltar-404">{resultado.botao}</button>
        </Link>
      </section>
    </main>
    <Footer />
    </>
  )
}
