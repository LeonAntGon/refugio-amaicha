import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "@/components/icons";
import { LazyBookingForm } from "@/components/lazy-booking-form";
import { Plaque, Rombo } from "@/components/marks";
import { Picture } from "@/components/picture";
import { Viewer } from "@/components/viewer";
import { everyHouse, unitHref, units } from "@/data/units";

export const dynamicParams = false;
export const generateStaticParams = () => units.map((u) => ({ slug: u.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const unit = units.find((u) => u.slug === slug);
  if (!unit) return {};
  const title = `${unit.name} en ${unit.place}`;
  const description = `${unit.summary} ${unit.capacityLabel}. Elegí tus fechas y consultá por WhatsApp.`;
  // La imagen para compartir se repite acá porque definir openGraph en la página reemplaza la heredada.
  return {
    title,
    description,
    alternates: { canonical: unitHref(slug) },
    openGraph: { type: "website", locale: "es_AR", siteName: "Refugio Amaicha", title: `${title} | Refugio Amaicha`, description, images: [{ url: "/opengraph-image.jpg", width: 1200, height: 630 }] },
  };
}

export default async function UnitPage({ params }: Props) {
  const { slug } = await params;
  const unit = units.find((u) => u.slug === slug);
  if (!unit) notFound();
  const others = units.filter((u) => u.slug !== slug);

  return (
    <div style={{ "--tela": unit.color, "--sobre": unit.ink } as React.CSSProperties}>
      <section className="unit-head" aria-labelledby="nombre">
        <div className="wrap">
          <Link className="crumb" href={unit.number ? "/#casas" : "/#santa-rosa"}><ArrowLeft width={18} height={18} /> {unit.number ? "Todas las casas" : "Camping y dormis"}</Link>
          <div className="unit-title">
            {unit.number ? <Plaque n={unit.number} /> : <Rombo className="unit-rombo" />}
            <div>
              <h1 id="nombre">{unit.name}</h1>
              <p className="lead">{unit.summary}</p>
              <p className="unit-meta">{unit.capacityLabel}, en {unit.place}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap unit-body">
        <Viewer photos={unit.photos} label={`Fotos de ${unit.name}`}>
          <ul className="unit-photos" data-count={unit.photos.length}>
            {unit.photos.map((p, i) => (
              <li key={p.src}>
                <button type="button" data-photo={i} aria-label={`Ampliar: ${p.alt}`}>
                  <Picture src={p.src} alt={p.alt} sizes={unit.photos.length === 1 ? "(min-width: 1024px) 720px, 100vw" : i === 0 && unit.photos.length % 2 ? "(min-width: 1024px) 720px, 270px" : "(min-width: 1024px) 360px, 270px"} />
                </button>
              </li>
            ))}
          </ul>
        </Viewer>

        <section id="fechas" className="panel" aria-labelledby="fechas-t">
          <h2 id="fechas-t">Elegí tus fechas</h2>
          <LazyBookingForm initial={slug} fixed />
        </section>

        <section className="unit-facts" aria-labelledby="tiene-t">
          <h2 id="tiene-t">Qué tiene</h2>
          <ul className="ticks">{[...unit.details, ...(unit.number ? everyHouse : [])].map((d) => <li key={d}><Check />{d}</li>)}</ul>
        </section>
      </div>

      <nav className="others" aria-label="Otros alojamientos">
        {others.map((u) => (
          <Link key={u.slug} href={unitHref(u.slug)} style={{ "--tela": u.color, "--sobre": u.ink } as React.CSSProperties}>
            <strong>{u.name}</strong><span>{u.capacityLabel}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
