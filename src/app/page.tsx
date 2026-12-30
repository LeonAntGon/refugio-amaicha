import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Houses } from "@/components/houses";
import { Check, Close } from "@/components/icons";
import { LazyBookingForm } from "@/components/lazy-booking-form";
import { Rombo } from "@/components/marks";
import { Picture } from "@/components/picture";
import { photo } from "@/data/photos";
import { site } from "@/data/site";
import { everyHouse, santaRosa, unitHref } from "@/data/units";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Minutos desde la puerta: también ubican cada punto sobre el camino. */
const nearby = [
  { min: 1, name: "La avenida" },
  { min: 2, name: "El súper" },
  { min: 3, name: "La plaza" },
  { min: 5, name: "El lago y el casino" },
];

const notHere = ["Desayuno", "Pileta", "Aire acondicionado", "Accesos adaptados para sillas de ruedas"];

const river = photo("portada-02", "El río en Santa Rosa de Calamuchita, entre árboles y orillas de pasto");

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LodgingBusiness",
  name: site.name,
  description: site.description,
  url: site.url,
  image: `${site.url}/img/frente.webp`,
  address: { "@type": "PostalAddress", streetAddress: "Cacique Tiqui 41", addressLocality: "Embalse", addressRegion: "Córdoba", postalCode: "X5856", addressCountry: "AR" },
  geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
  hasMap: site.mapsHref,
  telephone: `+${site.whatsapp}`,
  email: site.email,
  checkinTime: site.checkIn,
  checkoutTime: site.checkOut,
  petsAllowed: true,
  numberOfRooms: 5,
  sameAs: [site.instagramHref],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero" aria-labelledby="titulo">
        <div className="wrap hero-text">
          <h1 id="titulo">Tu refugio a tres cuadras del lago</h1>
          <div>
            <p className="lead">Cinco casas equipadas en pleno centro de Embalse, Córdoba. Te atiende la familia y tu mascota es bienvenida.</p>
            <div className="actions">
              <Link className="btn btn-cal" href="#reservar">Elegir fechas</Link>
              <Link className="link" href="#casas">Ver las casas</Link>
            </div>
          </div>
        </div>
        <div className="scene">
          <Rombo className="scene-sol" />
          <Image src="/img/casa-cielo.webp" alt="Frente de Refugio Amaicha: casa blanca de dos plantas con balcón, escalera y jardín" fill preload fetchPriority="high" sizes="(min-width: 768px) 100vw, 780px" />
        </div>
      </section>

      <section id="casas" className="houses" aria-labelledby="casas-t"><Houses /></section>

      <section className="section wrap plain" aria-labelledby="hay-t">
        <h2 id="hay-t">Sin vueltas: qué hay y qué no</h2>
        <div>
          <h3>En las cinco casas</h3>
          <ul className="ticks">{everyHouse.map((t) => <li key={t}><Check />{t}</li>)}</ul>
        </div>
        <div>
          <h3>No tenemos</h3>
          <ul className="ticks ticks-no">{notHere.map((t) => <li key={t}><Close />{t}</li>)}</ul>
        </div>
        <dl className="terms">
          <div><dt>Ingreso</dt><dd>Desde las {site.checkIn}</dd></div>
          <div><dt>Salida</dt><dd>Hasta las {site.checkOut}, sin excepciones</dd></div>
          <div><dt>Pago</dt><dd>Transferencia o efectivo</dd></div>
          <div><dt>Mascotas</dt><dd>Bienvenidas</dd></div>
        </dl>
      </section>

      <section id="cerca" className="section near" aria-labelledby="cerca-t">
        <div className="wrap">
          <h2 id="cerca-t">Pleno centro, y aun así se duerme en silencio</h2>
          <p className="lead">Dejás el auto en la cochera y tenés todo a mano. Playa Maldonado también queda cerca.</p>
          <ol className="path">
            <li className="path-home"><Rombo /><strong>Tu casa</strong></li>
            {nearby.map((n) => (
              <li key={n.min} style={{ "--min": n.min } as React.CSSProperties}><i /><strong>{n.name}</strong><span>{n.min} min</span></li>
            ))}
          </ol>
        </div>
      </section>

      <section id="santa-rosa" className="river" aria-labelledby="rosa-t">
        <div className="river-photo"><Picture src={river.src} alt={river.alt} sizes="100vw" /></div>
        <div className="wrap river-in">
          <div className="river-head">
            <h2 id="rosa-t">¿Preferís dormir cerca del río?</h2>
            <p className="lead">En Santa Rosa de Calamuchita, otra localidad del valle, están el camping y los dormis Pichirichi.</p>
          </div>
          {santaRosa.map((u) => (
            <article key={u.slug} className="stay-card">
              <div className="cover"><Picture src={u.photos[0].src} alt={u.photos[0].alt} sizes="(min-width: 1280px) 360px, (min-width: 640px) 50vw, 100vw" /></div>
              <h3><Link href={unitHref(u.slug)}>{u.name}</Link></h3>
              <p>{u.summary}</p>
              <p className="stay-cap">{u.slug === "camping" ? "$ 8.500 por persona (diciembre de 2026)" : u.capacityLabel}</p>
              <Link className="btn btn-cal" href={`${unitHref(u.slug)}#fechas`} aria-label={`Elegir fechas en ${u.name}`}>Elegir fechas</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="family" aria-labelledby="fam-t">
        <Rombo className="family-rombo" />
        <div className="wrap family-in">
          <div>
            <h2 id="fam-t">El nombre vino de un viaje</h2>
            <p className="lead">En un viaje familiar al norte, una anfitriona nos recibió muy bien. De ahí salió Amaicha.</p>
            <p>Somos Marcelo, Pedro, Sol y Cati. Cuando escribís, te contesta uno de nosotros.</p>
          </div>
          <figure>
            <blockquote><p>“Nos atendió espectacular. La cabaña está excelente.”</p></blockquote>
            <figcaption>
              Nico Pons, en Google. <a href={site.mapsHref} target="_blank" rel="noopener">{site.rating.value} de 5 con {site.rating.count} reseñas</a>. Lo que más repiten: la ubicación, la atención de Cata y la comodidad.
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="reservar" className="section book" aria-labelledby="reserva-t">
        <div className="wrap book-in">
          <h2 id="reserva-t">Elegí tus fechas</h2>
          <p className="lead">Marcá la casa y los días. La consulta le llega a la familia por WhatsApp.</p>
          <div className="panel"><LazyBookingForm /></div>
        </div>
      </section>

      <section id="como-llegar" className="arrive" aria-labelledby="llegar-t">
        <div className="arrive-text">
          <h2 id="llegar-t">Cómo llegar</h2>
          <p className="lead">{site.street}, Embalse.</p>
          <p>Venís por la Ruta Provincial 5 y pasás el Monolito.</p>
          <a className="btn btn-cal" href={site.mapsHref} target="_blank" rel="noopener">Abrir en Google Maps</a>
        </div>
        <iframe title="Mapa de Refugio Amaicha" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${site.geo.lat},${site.geo.lng}&z=15&hl=es&output=embed`} />
      </section>
    </>
  );
}
