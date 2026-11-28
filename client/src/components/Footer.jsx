import { Link } from "react-router-dom";

function Footer() {
    return (
        <>
        <footer>
            <div class="ondasFooter">
                <svg class="footer1" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                    <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
                </svg>

                <svg class="footer2" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                    <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
                </svg>

                <svg class="footer3" viewBox="0 0 800 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                    <path d="M0,0 L800,0 L800,80 Q600,30 400,60 Q200,90 0,40 Z" />
                </svg>
            </div>
            <div id="footerContent">
                <div id="topFooterContent">
                    
                    <ul id="footerItems">
                        <li><Link to="/ajuda">Ajuda</Link></li>
                        <li><Link to="/feedback">Feedback</Link></li>
                        <li><Link to="/privacidade">Privacidade</Link></li>
                        <li><Link to="/termos">Termos</Link></li>
                    </ul>
                    <hr id="footerLine"/>
                </div>

                <div id="bottomFooterContent">
                    <span>©2026 Ararapost</span>
                </div>
            </div>
        </footer>
        </>
    );
}

export default Footer;