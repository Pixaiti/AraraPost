import Header from '../components/Header';
import Footer from '../components/Footer';
import '../App.css'
 
function Feedback() {
  return (
    <>
    <Header />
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