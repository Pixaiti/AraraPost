import Header from '../components/Header';
import Footer from '../components/Footer';
import '../App.css'
 
function Feedback() {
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
    <section className="feedback-section">
        <div className="feedback-card">
            <h2>Envie seu feedback</h2>
            <p className="feedback-texto">
            Encontrou algum problema, tem uma sugestão de melhoria ou quer compartilhar uma ideia para o <strong>AraraPost</strong>? Sua opinião ajuda a deixar a plataforma ainda melhor.
            </p>
            <a href="mailto:arara.post.oficial@gmail.com?subject=Feedback%20-%20AraraPost&body=Ol%C3%A1!%20Gostaria%20de%20enviar%20o%20seguinte%20feedback%20sobre%20o%20AraraPost:" className="feedback-btn">Enviar feedback por e-mail</a>
            <p class="feedback-fallback">
            Ou escreva diretamente para: <span>arara.post.oficial@gmail.com</span>
            </p>
        </div>
    </section>
    <Footer />
    </>
  );
}
 
export default Feedback;