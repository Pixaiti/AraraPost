import Header from '../components/Header';
import Footer from '../components/Footer';
import '../App.css'
 
function TermosDeUso() {
  return (
    <>
    <Header />
    <main>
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
      <section className='privacidade-content'>
          <h1 className="privacidade-title">Termos de Uso – AraraPost</h1>
          <p className="privacidade-text">Ao acessar, criar uma conta ou publicar conteúdos no AraraPost, você concorda com os termos descritos abaixo. Leia com atenção para garantir uma boa convivência na comunidade.</p>

          <h2 className="privacidade-sub-title">1. Sobre a plataforma</h2>
          <p className="privacidade-text">Ao acessar, criar uma conta ou publicar conteúdos no AraraPost, você concorda com os termos descritos abaixo. Leia com atenção para garantir uma boa convivência na comunidade.</p>
          
          <h2 className="privacidade-sub-title">2. Cadastro e conta</h2>
          <ul className="privacidade-list">
              <li>Você é responsável pela veracidade das informações fornecidas no cadastro e pela segurança da sua senha.</li>
              <li>Cada usuário responde por todas as publicações, comentários e interações feitas a partir da sua conta.</li>
          </ul>

          <h2 className="privacidade-sub-title">3. Regras de conteúdo e convivência</h2>
          <ul className="privacidade-list">
              <li>Para manter o ambiente seguro, respeitoso e útil para todos, não é permitido:</li>
              <li>Publicar projetos de terceiros como se fossem seus (plágio);</li>
              <li>Compartilhar conteúdo ofensivo, discriminatório, ilegal, violento ou com discurso de ódio;</li>
              <li>Praticar spam, golpes, divulgação de links maliciosos ou qualquer ação que prejudique o funcionamento do site;</li>
              <li>Desrespeitar, assediar ou expor dados pessoais de outros estudantes sem autorização.</li>
          </ul>

          <h2 className="privacidade-sub-title">4. Direitos autorais</h2>
          <p className="privacidade-text">Todo projeto, código, texto ou imagem publicado por você continua sendo de sua propriedade. Ao publicar no AraraPost, você apenas autoriza a plataforma a exibir e divulgar esse conteúdo para outros visitantes enquanto ele permanecer no ar. Você pode editar ou excluir suas publicações quando quiser.</p>

          <h2 className="privacidade-sub-title">5. Moderação</h2>
          <p className="privacidade-text">A equipe do AraraPost reserva-se o direito de remover conteúdos ou suspender contas que violem estes Termos de Uso, sem necessidade de aviso prévio, para preservar a segurança da comunidade.</p>

          <h2 className="privacidade-sub-title">6. Disponibilidade e alterações</h2>
          <p className="privacidade-text">Por ser um projeto gratuito e em constante evolução, o AraraPost pode passar por atualizações, manutenções temporárias ou mudanças em seus recursos. Estes Termos de Uso também podem ser atualizados periodicamente, e a versão mais recente estará sempre disponível nesta página.</p>

          <h2 className="privacidade-sub-title">7. Contato</h2>
          <p className="privacidade-text">Dúvidas sobre estes termos ou denúncias de conteúdo inadequado podem ser enviadas para: arara.post.oficial@gmail.com.</p>
      </section>
    </main>
    <Footer />
    </>
  );
}
 
export default TermosDeUso;