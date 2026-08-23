import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import '../App.css'
 
export default function NotFoundPage() {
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
        <h1 id="numero-404">404</h1>
        <p id="texto-404">Essa página não foi encontrada.</p>
        <Link to="/">
          <button className="cadastro" id="voltar-404">Voltar para o início</button>
        </Link>
      </section>
    </main>
    <Footer />
    </>
  )
}