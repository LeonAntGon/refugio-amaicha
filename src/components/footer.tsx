import { contactHref, site } from "@/data/site";
import { Lock } from "./icons";
import { Rombo, Wordmark } from "./marks";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <div className="footer-logo"><Rombo /><Wordmark /></div>
        <ul>
          <li><a href={contactHref("¡Hola! Quiero hacer una consulta sobre Refugio Amaicha.")} target="_blank" rel="noopener">WhatsApp {site.whatsappLabel}</a></li>
          <li><a href={site.instagramHref} target="_blank" rel="noopener">Instagram @refugioamaicha</a></li>
          <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
        </ul>
        <address>{site.street}<br />{site.city}<br />Atendemos de 7 a 22 h</address>
      </div>
      <div className="wrap footer-end">
        <p>Sitio web diseñado y desarrollado por <a href="https://zentt.agency" target="_blank" rel="noopener" aria-label="Zentt, agencia web (se abre en una pestaña nueva)">Zentt</a></p>
        <a className="footer-lock" href="https://zentt.agency/login" target="_blank" rel="noopener nofollow" aria-label="Acceso para los dueños: iniciar sesión en Zentt">
          <Lock width={18} height={18} />
        </a>
      </div>
    </footer>
  );
}
