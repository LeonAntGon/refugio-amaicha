"use client";

import Link from "next/link";
import { useState } from "react";
import { contactHref } from "@/data/site";
import { houses, unitHref } from "@/data/units";
import { Plaque } from "./marks";
import { Picture } from "./picture";
import { Viewer } from "./viewer";

const GROUPS = [
  { label: "Hasta 4 personas", people: 4 },
  { label: "5 o 6 personas", people: 6 },
];

/** Las cinco casas como franjas de una manta. Las que no alcanzan para el grupo se pliegan. */
export function Houses() {
  const [people, setPeople] = useState(4);
  const fitting = houses.filter((h) => h.capacity >= people).length;

  return (
    <>
      <div className="wrap houses-head">
        <h2 id="casas-t">Cinco casas, cada una con su puerta</h2>
        <fieldset className="switch">
          <legend>¿Cuántos son?</legend>
          {GROUPS.map((g) => (
            <label key={g.people}>
              <input type="radio" name="grupo" checked={people === g.people} onChange={() => setPeople(g.people)} />
              <span>{g.label}</span>
            </label>
          ))}
        </fieldset>
        <p className="sr" role="status">{fitting} casas alcanzan para tu grupo</p>
      </div>

      <div className="manta">
        {houses.map((h) => {
          const fits = h.capacity >= people;
          return (
            <article key={h.slug} className="franja" data-fits={fits} style={{ "--tela": h.color, "--sobre": h.ink } as React.CSSProperties} aria-labelledby={`${h.slug}-t`}>
              <div className="franja-text">
                <Plaque n={h.number!} />
                <div className="franja-info">
                  <h3 id={`${h.slug}-t`}><Link href={unitHref(h.slug)}>{h.name}</Link></h3>
                  <p className="franja-cap">{h.capacityLabel}</p>
                  <div className="franja-more" inert={!fits}>
                    <p>{h.summary}</p>
                    <Link className="btn btn-tela" href={`${unitHref(h.slug)}#fechas`} aria-label={`Elegir fechas en la ${h.name}`}>Elegir fechas</Link>
                  </div>
                </div>
              </div>
              <Viewer photos={h.photos} label={`Fotos de la ${h.name}`}>
                <ul className="franja-photos" inert={!fits}>
                  {h.photos.slice(0, 4).map((p, i) => (
                    <li key={p.src}>
                      <button type="button" data-photo={i} aria-label={`Ampliar: ${p.alt}`}>
                        <Picture src={p.src} alt={p.alt} sizes="(min-width: 1536px) 17vw, (min-width: 1024px) 20vw, (min-width: 768px) 25vw, 210px" />
                      </button>
                    </li>
                  ))}
                </ul>
              </Viewer>
            </article>
          );
        })}
      </div>
      <p className="wrap houses-more">¿Son más de seis? <a href={contactHref("¡Hola! Somos más de seis y queremos ir a Refugio Amaicha. ¿Qué opciones hay?")} target="_blank" rel="noopener">Escribinos y te decimos qué opciones hay</a>.</p>
    </>
  );
}
