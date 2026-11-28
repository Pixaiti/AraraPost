import Header from '../components/Header';
import Footer from '../components/Footer';
import '../App.css'
 
function Privacidade() {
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
            <h1 className="privacidade-title">Política de Privacidade – AraraPost</h1>
            <p className="privacidade-text">A sua privacidade é importante para nós. Esta Política de Privacidade explica de forma simples e transparente como o AraraPost coleta, utiliza e protege as informações dos estudantes que utilizam a plataforma.</p>
            <h2 className="privacidade-sub-title">1. Quais dados coletamos</h2>
            <ul className="privacidade-list">
                <li>Para que você possa publicar projetos e interagir com outros usuários, podemos coletar:</li>
                <li>Dados de cadastro: Nome, endereço de e-mail, curso ou área de interesse e foto de perfil (opcional).</li>
                <li>Conteúdo publicado: Projetos, textos, imagens, links e comentários que você decide compartilhar na plataforma.</li>
                <li>Dados de navegação: Informações técnicas básicas (como navegador utilizado e páginas acessadas) para manter o site funcionando corretamente e melhorar a experiência de uso.</li>
            </ul>
            <h2 className="privacidade-sub-title">2. Como usamos essas informações</h2>
            <ul className="privacidade-list">
                <li>Utilizamos os seus dados exclusivamente para:</li>
                <li>Permitir a criação e o gerenciamento da sua conta;</li>
                <li>Exibir os seus projetos e o seu perfil para outros estudantes;</li>
                <li>Responder dúvidas, sugestões ou pedidos de suporte enviados por você;</li>
                <li>Garantir a segurança da plataforma e prevenir abusos ou spam.</li>
            </ul>
            <h2 className="privacidade-sub-title">3. O que fica visível para outras pessoas</h2>
            <p className="privacidade-text">O AraraPost é uma plataforma aberta de compartilhamento. Por isso, o seu nome de perfil, foto, biografia e os projetos que você publicar ficarão visíveis para outros visitantes. O seu e-mail pessoal e senha nunca são exibidos publicamente nem vendidos ou repassados a terceiros.</p>
            <h2 className="privacidade-sub-title">4. Seus direitos</h2>
            <ul className="privacidade-list">
                <li>Em conformidade com a Lei Geral de Proteção de Dados (LGPD), você tem total controle sobre as suas informações e pode, a qualquer momento:</li>
                <li>Editar ou atualizar seus dados de perfil;</li>
                <li>Excluir projetos publicados por você;</li>
                <li>Solicitar a exclusão completa da sua conta e dos seus dados pessoais.</li>
            </ul>
            <h2 className="privacidade-sub-title">5. Contato</h2>
            <p className="privacidade-text">Se tiver qualquer dúvida sobre como seus dados são tratados ou quiser solicitar a remoção de informações, entre em contato pelo e-mail: arara.post@gmail.com.</p>
        </section>
    </main>
    <Footer />
    </>
  );
}
 
export default Privacidade;