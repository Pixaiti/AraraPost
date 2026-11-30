import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Swiper from "swiper";
import { Navigation, Pagination, Scrollbar } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
 
function SobreNosContent() {
  return (
    <>
        <main className="main-sobre-nos">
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
            
            <h1 className="sobreNosTitle">Sobre Nós</h1>
            <div id="conteudoSobreNos">
                <div id="introducaoSobreNos">
                    <p className="contentSobreNosText">
                        O AraraPost é um website dinâmico criado para promover a interação entre estudantes através do compartilhamento de projetos pessoais e educacionais. Aqui, o conhecimento não fica guardado na gaveta: qualquer aluno pode publicar suas criações de forma totalmente livre e gratuita.
                    </p>
                </div>
                <h1 className="sobreNosTitle">Objetivo</h1>
                <div id="objetivoSobreNos">
                    <p className="contentSobreNosText">
                        Acreditamos que os melhores aprendizados acontecem quando trocamos experiências. Muitas vezes, trabalhos incríveis feitos na escola, na faculdade ou no tempo livre acabam sendo vistos por poucas pessoas. O AraraPost nasceu para mudar isso — oferecendo uma vitrine aberta onde suas ideias ganham voz, alcance e novos olhares.
                    </p>
                </div>
                <div id="membrosSobreNos">
                    <section class="equipe-section">
                        <div class="equipe-header">
                            <h2>Quem faz o AraraPost</h2>
                            <p>Conheça os estudantes responsáveis por produzir essa plataforma</p>
                        </div>

                        <div class="equipe-grid">
                            <article class="membro-card">
                            <img src="https://instagram.ftow5-1.fna.fbcdn.net/v/t51.82787-19/719202559_18117768991704204_2623144609891841084_n.jpg?stp=dst-jpg_s150x150_tt6&_nc_cat=104&_nc_map=urlgen_bucketless&ig_cache_key=GP8o3iqMhN-QA15AADx0FesfSGckbmNDAQAB1501500j-ccb7-5&ccb=7-5&_nc_sid=669407&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLnd3dy4xMDgwLkMzIn0%3D&_nc_ohc=e3Cs1d3iNTgQ7kNvwHjwd4S&_nc_oc=Adrdwb_AvpXQkgNdtEV4E5qHOAp9bVbeYWJZzqcTFOuxMA2hxlA3PmOXzIeg1V5V5zc&_nc_zt=24&_nc_ht=instagram.ftow5-1.fna&_nc_gid=TNjca0zd9xD_JKq8lEBGNQ&_nc_ss=7b7a8&_nc_ct=RQosPBUCFQIAAAA&oh=00_AQWNptcLOnD9Pp_zOxHWlksy1zZjnoEWsxuwVowJAF41hQ&oe=6B0FD2D3" alt="Foto do Membro 1" class="membro-foto" />
                            <h3>Raphael Lombardi</h3>
                            <span class="membro-cargo">Desenvolvedor Front-end</span>
                            <p class="membro-bio">
                                Desenvolvedor responsável pela interface e identidade visual da plataforma.
                            </p>
                            <div class="membro-links">
                                <a href="https://github.com/RaphaelLombardi" target="_blank">GitHub</a>
                            </div>
                            </article>
                            <article class="membro-card">
                            <img src="https://instagram.ftow5-1.fna.fbcdn.net/v/t51.82787-19/726673934_18006708893927706_8632026703753107787_n.jpg?stp=dst-jpg_s150x150_tt6&_nc_cat=111&_nc_map=urlgen_bucketless&ig_cache_key=GA4qUCsaSTKfAfk-AEvZ43iNHst3bmNDAQAB1501500j-ccb7-5&ccb=7-5&_nc_sid=669407&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLnd3dy4xMDgwLkMzIn0%3D&_nc_ohc=UJen0rjva54Q7kNvwHlcyif&_nc_oc=AdrNr1M6DaC16cuqrWUtMaMYfxd3qcCZTJEDn_pcKwNNM2I-P5gP0lppvaDDReXDOis&_nc_zt=24&_nc_ht=instagram.ftow5-1.fna&_nc_gid=dfxvXCEhTekbO69A0dALQQ&_nc_ss=7b7a8&_nc_ct=RQosPBUCFQIAAAA&oh=00_AQWcl2YD-eMxg8PyWRf_vlPlE78bKexcU2FAlHEL7mnqGw&oe=6B0FD9BC" alt="Foto do Membro 2" class="membro-foto" />
                            <h3>Gustavo Picheidt</h3>
                            <span class="membro-cargo">Desenvolvedor Fullstack</span>
                            <p class="membro-bio">
                                Desenvolvedor responsável pela estruturação do software da plataforma.
                            </p>
                            <div class="membro-links">
                                <a href="https://github.com/Pixaiti/" target="_blank">GitHub</a>
                            </div>
                            </article>
                            <article class="membro-card">
                            <img src="https://instagram.ftow5-1.fna.fbcdn.net/v/t51.82787-19/796640990_18156596308511747_4067334077899650703_n.jpg?stp=dst-jpg_s150x150_tt6&_nc_cat=106&_nc_map=urlgen_bucketless&ig_cache_key=GN7Gey8DjEwBVIFAAI_2DFDLEnI4bmNDAQAB1501500j-ccb7-5&ccb=7-5&_nc_sid=669407&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLnd3dy4xMDgwLkMzIn0%3D&_nc_ohc=zqbUVcppz8YQ7kNvwEPbWhp&_nc_oc=AdoS4SynFVBrsYkVbYT1Po5GddQ7dAM2ipsmApsa_5GAsD7KJgVYbla8C0KalYUlJM4&_nc_zt=24&_nc_ht=instagram.ftow5-1.fna&_nc_gid=Cl2T0DlFexlQjSyBcYKi7g&_nc_ss=7b7a8&_nc_ct=RQosPBUCFQIAAAA&oh=00_AQUazQ2qANUz7JAJINU7IdErc-niEFMYuAcUEgeYcGr49A&oe=6B0FDCEB" alt="Foto do Membro 3" class="membro-foto" />
                            <h3>Emanoelly Borges</h3>
                            <span class="membro-cargo">Desenvolvedor banco de dados</span>
                            <p class="membro-bio">
                                Desenvolvedor responsável pelo banco de dados da plataforma.
                            </p>
                            <div class="membro-links">
                                <a href="https://github.com/heymanuzin" target="_blank">GitHub</a>
                            </div>
                            </article>
                        </div>
                        </section>
                </div>
                <div id="recado-container">
                    <div className="recado">
                    <p>
                        Já pensou em publicar seu próprio projeto no AraraPost? <Link to="/criar-projeto">Clique aqui</Link> e comece agora uma
                        nova jornada na plataforma!
                    </p>
                    </div>
                </div>
            </div>
        </main>
    </>
  );
}
 
export default SobreNosContent;
 