"use client";

import { Fragment, useEffect, useId, useRef, useState } from "react";
import { contactHref, site } from "@/data/site";
import { formatDate, nightsBetween, plural } from "@/lib/dates";
import { santaRosa, units } from "@/data/units";
import { useZenttUnits } from "@/lib/use-zentt-units";
import { createReserva, getNochesOcupadas, ZenttError } from "@/lib/zentt";
import { RangeCalendar } from "./calendar";
import { Minus, Plus } from "./icons";
import { PhoneField } from "./phone-field";
import { Plaque } from "./marks";

/** Mismos códigos que el formulario de Zentt. */
const REASONS = [
  ["", "Elegí una opción"],
  ["vacaciones", "Vacaciones"],
  ["trabajo", "Trabajo"],
  ["escapada", "Escapada romántica"],
  ["familia", "Familia"],
  ["otro", "Otro"],
] as const;
const reasonLabel = (v: string) => REASONS.find(([k]) => k === v)?.[1] ?? v;

type Errors = Partial<Record<"fechas" | "nombre" | "telefono" | "email" | "personas", string>>;

function Counter({ label, value, min, max, onChange }: {
  label: string; value: number; min: number; max: number; onChange: (n: number) => void;
}) {
  return (
    <div className="counter">
      <p className="counter-l">{label}</p>
      <div className="counter-c" role="group" aria-label={label}>
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Quitar ${label.toLowerCase()}`}><Minus width={16} height={16} /></button>
        <output aria-live="polite" aria-label={`${label}: ${value}`}>{value}</output>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`Sumar ${label.toLowerCase()}`}><Plus width={16} height={16} /></button>
      </div>
    </div>
  );
}

/**
 * Consulta con calendario, con los mismos campos que el resto de las webs de Zentt.
 * Si el alojamiento está dado de alta en Zentt muestra las noches ocupadas y envía la solicitud al sistema;
 * si no, el mismo calendario arma el mensaje para WhatsApp. `fixed` deja un solo alojamiento, sin selector.
 */
export function BookingForm({ initial = units[0].slug, fixed = false }: { initial?: string; fixed?: boolean }) {
  const remotes = useZenttUnits();
  const uid = useId();
  const id = (n: string) => `${uid}-${n}`;
  const formRef = useRef<HTMLFormElement>(null);

  const [slug, setSlug] = useState(initial);
  const unit = units.find((u) => u.slug === slug)!;
  const remote = remotes.find((r) => r.slug === slug);
  const connected = Boolean(remote);
  const capacity = remote?.capacidad || unit.capacity;
  const numero = (remote?.telefono_whatsapp ?? "").replace(/\D/g, "") || site.whatsapp;

  const [range, setRange] = useState({ from: "", to: "" });
  const [adultos, setAdultos] = useState(2);
  const [ninos, setNinos] = useState(0);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [mascotas, setMascotas] = useState(false);
  const [mascotasDetalle, setMascotasDetalle] = useState("");
  const [motivo, setMotivo] = useState("");
  const [notas, setNotas] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState("");

  const nights = nightsBetween(range.from, range.to);
  const guests = adultos + ninos;

  const [blocked, setBlocked] = useState<Set<string> | null>(null);
  const [failed, setFailed] = useState(false);
  // Si el calendario no carga, el formulario sigue funcionando por WhatsApp.
  const live = connected && !failed;
  useEffect(() => {
    if (!connected) return;
    const ctl = new AbortController();
    setBlocked(null);
    setFailed(false);
    getNochesOcupadas(slug, ctl.signal).then(setBlocked, (e) => e.name !== "AbortError" && setFailed(true));
    return () => ctl.abort();
  }, [connected, slug]);

  /** Cada contador se mueve siempre; si el total se pasa del máximo, cede el otro. */
  const changeAdultos = (n: number) => {
    const a = Math.max(1, Math.min(n, capacity));
    setAdultos(a);
    if (a + ninos > capacity) setNinos(Math.max(0, capacity - a));
  };
  const changeNinos = (n: number) => {
    const k = Math.max(0, Math.min(n, capacity - 1));
    setNinos(k);
    if (adultos + k > capacity) setAdultos(Math.max(1, capacity - k));
  };
  const pickUnit = (next: string) => {
    const cap = units.find((u) => u.slug === next)!.capacity;
    setSlug(next);
    const a = Math.min(adultos, cap);
    setAdultos(a);
    setNinos(Math.min(ninos, cap - a));
  };

  const buildMessage = () => {
    const lines = [
      live
        ? `¡Hola! Acabo de enviar una solicitud de reserva en ${site.name}.`
        : `¡Hola! Quiero consultar disponibilidad en ${site.name}.`,
      `Alojamiento: ${unit.name} (${unit.place})`,
      `Llegada: ${formatDate(range.from)}`,
      `Salida: ${formatDate(range.to)} (${plural(nights, "noche", "noches")})`,
      `Personas: ${plural(adultos, "adulto", "adultos")}${ninos ? ` y ${plural(ninos, "niño", "niños")}` : ""}`,
      `Nombre: ${nombre.trim()}`,
      `WhatsApp: ${telefono}`,
      `Email: ${email.trim()}`,
    ];
    if (mascotas) lines.push(`Mascotas: sí${mascotasDetalle.trim() ? ` (${mascotasDetalle.trim()})` : ""}`);
    if (motivo) lines.push(`Motivo del viaje: ${reasonLabel(motivo)}`);
    if (notas.trim()) lines.push(`Notas: ${notas.trim()}`);
    return lines.join("\n");
  };

  const validate = () => {
    const next: Errors = {};
    if (!nombre.trim()) next.nombre = "Ingresá tu nombre y apellido.";
    if (!/^\+[1-9]\d{7,14}$/.test(telefono)) next.telefono = "Ingresá un WhatsApp válido.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Ingresá un email válido.";
    if (!range.from || !range.to) next.fechas = "Elegí las fechas de llegada y salida.";
    else if (nights < 1) next.fechas = "La estadía debe ser de al menos una noche.";
    if (guests > capacity) next.personas = `Entran hasta ${capacity} personas en total.`;
    setErrors(next);
    return next;
  };

  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    setDone(false);
    const next = validate();
    const first = (["fechas", "nombre", "telefono", "email", "personas"] as const).find((k) => next[k]);
    if (first) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus());
      return;
    }
    const message = buildMessage();
    const url = contactHref(message, numero);
    setSent(url);

    // Con la habitación conectada a Zentt, la solicitud entra directo al sistema de reservas.
    if (live) {
      // Se abre antes de esperar a Zentt: si se abre después, el navegador la bloquea.
      const waWindow = window.open("", "_blank");
      if (waWindow) waWindow.opener = null;
      setSending(true);
      try {
        await createReserva(slug, {
          nombre_turista: nombre.trim(),
          email_turista: email.trim(),
          telefono_turista: telefono,
          adultos,
          ninos,
          mascotas,
          mascotas_detalle: mascotas ? mascotasDetalle.trim() : "",
          motivo_viaje: motivo,
          notas: notas.trim(),
          check_in: range.from,
          check_out: range.to,
        });
        setDone(true);
        if (waWindow) waWindow.location.href = url;
        setRange({ from: "", to: "" });
        getNochesOcupadas(slug).then(setBlocked, () => {});
      } catch (err) {
        waWindow?.close();
        setSubmitError(
          err instanceof ZenttError && err.status === 409
            ? "Esas fechas ya no están disponibles. Elegí otras noches."
            : err instanceof ZenttError && err.status === 400
              ? err.message
              : "No pudimos enviar la solicitud. Probá de nuevo o consultanos por WhatsApp.",
        );
        if (err instanceof ZenttError && err.status === 409) getNochesOcupadas(slug).then(setBlocked, () => {});
      } finally {
        setSending(false);
      }
      return;
    }
    window.open(url, "_blank", "noopener");
  };

  return (
    <form ref={formRef} className="form" onSubmit={onSubmit} noValidate>
      <div className="form-when">
      {!fixed && (
        <fieldset className="picker">
          <legend>¿Dónde querés quedarte?</legend>
          <div className="picker-row">
            {units.map((u) => (
              <Fragment key={u.slug}>
              {u === santaRosa[0] && <span className="picker-break" />}
              <label style={{ "--tela": u.color, "--sobre": u.ink } as React.CSSProperties} className={u.number ? "pick pick-house" : "pick"}>
                <input type="radio" name={`${uid}-unit`} checked={slug === u.slug} onChange={() => pickUnit(u.slug)} />
                <span>{u.number ? <><Plaque n={u.number} /><span className="sr">{u.name}</span></> : u.name}</span>
              </label>
              </Fragment>
            ))}
          </div>
          <p className="picked" role="status"><strong>{unit.name}</strong> en {unit.place}. {unit.capacityLabel}.</p>
        </fieldset>
      )}

      <div data-field="fechas" tabIndex={-1} role="group" aria-label="Fechas de la estadía" aria-describedby={errors.fechas ? id("e-fechas") : undefined}>
        {connected && failed && <p className="note">No pudimos cargar las noches ocupadas. Elegí tus fechas igual y te confirmamos por WhatsApp.</p>}
        {live && blocked === null
          ? <p className="note" role="status">Cargando el calendario…</p>
          : <RangeCalendar key={slug} from={range.from} to={range.to} onChange={setRange} blocked={live && blocked ? blocked : undefined} />}
        {errors.fechas && <p className="err" id={id("e-fechas")}>{errors.fechas}</p>}
      </div>
      <dl className="stay">
        <div><dt>Llegada</dt><dd>{range.from ? formatDate(range.from) : "Sin elegir"}</dd>{unit.number && <dd className="stay-h">desde las {site.checkIn}</dd>}</div>
        <div><dt>Salida</dt><dd>{range.to ? formatDate(range.to) : "Sin elegir"}</dd>{unit.number && <dd className="stay-h">hasta las {site.checkOut}</dd>}</div>
      </dl>

      <div className="counters">
        <Counter label="Adultos" value={adultos} min={1} max={capacity} onChange={changeAdultos} />
        <Counter label="Niños" value={ninos} min={0} max={Math.max(0, capacity - 1)} onChange={changeNinos} />
      </div>
      {errors.personas && <p className="err" data-field="personas" tabIndex={-1}>{errors.personas}</p>}

      </div>

      <div className="form-who">
      <div className="field">
        <label htmlFor={id("nombre")}>Nombre y apellido</label>
        <input id={id("nombre")} data-field="nombre" name="nombre" type="text" autoComplete="name" maxLength={100} placeholder="Ej. María Pérez…" required value={nombre} onChange={(e) => setNombre(e.target.value)} aria-invalid={Boolean(errors.nombre)} aria-describedby={errors.nombre ? id("e-nombre") : undefined} />
        {errors.nombre && <p className="err" id={id("e-nombre")}>{errors.nombre}</p>}
      </div>

      <div className="field">
        <label htmlFor={id("tel")}>WhatsApp</label>
        <PhoneField id={id("tel")} value={telefono} onChange={setTelefono} invalid={Boolean(errors.telefono)} describedBy={`${id("h-tel")}${errors.telefono ? ` ${id("e-tel")}` : ""}`} />
        <p className="hint" id={id("h-tel")}>Elegí el país y escribí el número. El código se agrega solo.</p>
        {errors.telefono && <p className="err" id={id("e-tel")}>{errors.telefono}</p>}
      </div>

      <div className="field">
        <label htmlFor={id("mail")}>Email</label>
        <input id={id("mail")} data-field="email" name="email" type="email" inputMode="email" autoComplete="email" spellCheck={false} placeholder="tu@email.com" required value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? id("e-mail") : undefined} />
        {errors.email && <p className="err" id={id("e-mail")}>{errors.email}</p>}
      </div>

      <div className="field">
        <label className="check">
          <input type="checkbox" name="mascotas" checked={mascotas} onChange={(e) => { setMascotas(e.target.checked); if (!e.target.checked) setMascotasDetalle(""); }} />
          <span>Viajamos con mascotas</span>
        </label>
        {mascotas && (
          <input name="mascotas_detalle" type="text" autoComplete="off" aria-label="Qué mascota llevás" placeholder="Ej. un perro chico…" maxLength={150} value={mascotasDetalle} onChange={(e) => setMascotasDetalle(e.target.value)} />
        )}
      </div>

      <div className="field">
        <label htmlFor={id("motivo")}>Motivo del viaje</label>
        <select id={id("motivo")} name="motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)}>
          {REASONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      <div className="field">
        <label htmlFor={id("notas")}>Notas</label>
        <textarea id={id("notas")} name="notas" rows={3} maxLength={1000} autoComplete="off" placeholder="Ej. llegamos de noche…" value={notas} onChange={(e) => setNotas(e.target.value)} />
      </div>

      <button type="submit" className="btn btn-cielo form-submit" disabled={sending}>
        {live ? (sending ? "Enviando…" : "Enviar solicitud de reserva") : "Enviar consulta por WhatsApp"}
      </button>
      <p className="hint center">No se paga nada ahora. Te respondemos con la disponibilidad y el precio.</p>
      <div role="status" aria-live="polite">
        {submitError && <p className="err center">{submitError} <a href={sent} target="_blank" rel="noopener">Escribir por WhatsApp</a></p>}
        {done && <p className="note center">Solicitud enviada. También podés <a href={sent} target="_blank" rel="noopener">avisar por WhatsApp</a>.</p>}
        {!live && sent && <p className="note center">Se abrió WhatsApp con tu consulta. Si no se abrió, <a href={sent} target="_blank" rel="noopener">tocá acá</a>.</p>}
      </div>
      </div>
    </form>
  );
}
