import Header from '../components/Header';
import Footer from '../components/Footer';
import '../App.css'
 
function Ajuda() {
  return (
    <>
    <Header />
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
    <main className='ajudaContent'>
        <section>
            <h1>FAQ - Perguntas frequentes:</h1>
            <p>Em desenvolvimento</p>
            <p class="feedback-fallback">
                Em caso de urgência, escreva diretamente para: <span>arara.post.oficial@gmail.com</span>
            </p>
        </section>
    </main>
    <Footer />
    </>
  );
}
 
export default Ajuda;