"use client";

import { useEffect, useRef, useState } from "react";
import { addDays, addMonths, formatLongDate, formatMonth, nightsBetween, todayIso, weekdayIndex } from "@/lib/dates";
import { ArrowLeft, ArrowRight } from "./icons";

const WEEKDAYS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];

type Props = {
  from: string;
  to: string;
  onChange: (range: { from: string; to: string }) => void;
  /** Noches (YYYY-MM-DD) que ya no están disponibles. */
  blocked?: Set<string>;
};

const daysOf = (month: string) => {
  const first = `${month}-01`;
  return Array.from({ length: nightsBetween(first, `${addMonths(month, 1)}-01`) }, (_, i) => addDays(first, i));
};

/**
 * Calendario para elegir llegada y salida: un mes en pantallas chicas y dos cuando hay lugar.
 * Se usa con mouse, dedo o flechas del teclado.
 */
export function RangeCalendar({ from, to, onChange, blocked }: Props) {
  const today = todayIso();
  // Si al mes le quedan pocos días, arranca en el siguiente.
  const [month, setMonth] = useState((from || addDays(today, 5)).slice(0, 7));
  const [cursor, setCursor] = useState(from || today);
  const [hover, setHover] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  const months = [month, addMonths(month, 1)];

  const dayButton = (day: string) => root.current?.querySelector<HTMLButtonElement>(`[data-day="${day}"]`);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    dayButton(cursor)?.focus();
  }, [cursor]);

  const isBlocked = (day: string) => Boolean(blocked?.has(day));
  /** ¿Se puede dormir desde `start` hasta la mañana de `end` sin cruzar una noche ocupada? */
  const rangeFree = (start: string, end: string) => {
    for (let d = start; d < end; d = addDays(d, 1)) if (isBlocked(d)) return false;
    return true;
  };

  const choosingEnd = Boolean(from && !to);
  const preview = to || (choosingEnd && hover > from && rangeFree(from, hover) ? hover : "");
  const nights = nightsBetween(from, to);
  const tabbable = cursor >= today && months.includes(cursor.slice(0, 7)) ? cursor : month === today.slice(0, 7) ? today : `${month}-01`;

  /** Un día se puede elegir si es futuro y, o es una noche libre, o cierra una estadía válida. */
  const selectable = (day: string) => {
    if (day < today) return false;
    if (choosingEnd && day > from) return rangeFree(from, day);
    return !isBlocked(day);
  };

  const pick = (day: string) => {
    if (!selectable(day)) return;
    setCursor(day);
    if (choosingEnd && day > from) onChange({ from, to: day });
    else onChange({ from: day, to: "" });
  };

  const goTo = (next: string) => {
    setMonth(next);
    setCursor(next === today.slice(0, 7) ? today : `${next}-01`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = addDays(tabbable, step);
    if (next < today) return;
    moveFocus.current = true;
    // Si el día no está a la vista (o su mes está oculto en pantallas chicas), se pasa a ese mes.
    if (!dayButton(next)?.offsetParent) setMonth(next.slice(0, 7));
    setCursor(next);
  };

  return (
    <div className="cal" ref={root} onMouseLeave={() => setHover("")} onKeyDown={onKeyDown}>
      <p className="cal-hint" aria-live="polite">
        {!from ? "Tocá el día de llegada" : !to ? "Ahora tocá el día de salida" : `${nights} ${nights === 1 ? "noche" : "noches"}`}
      </p>
      <button type="button" className="cal-nav cal-prev" onClick={() => goTo(addMonths(month, -1))} disabled={month <= today.slice(0, 7)} aria-label="Mes anterior"><ArrowLeft width={18} height={18} /></button>
      <button type="button" className="cal-nav cal-next" onClick={() => goTo(addMonths(month, 1))} aria-label="Mes siguiente"><ArrowRight width={18} height={18} /></button>

      <div className="cal-months">
        {months.map((m) => (
          <div key={m} className="cal-month" role="group" aria-label={formatMonth(m)}>
            <p className="cal-title" aria-hidden="true">{formatMonth(m)}</p>
            <div className="cal-grid cal-weekdays" aria-hidden="true">{WEEKDAYS.map((w) => <span key={w}>{w}</span>)}</div>
            <div className="cal-grid cal-days">
              {daysOf(m).map((day, i) => {
                const taken = isBlocked(day);
                const ok = selectable(day);
                const isFrom = day === from;
                const isTo = day === to;
                const cls = [
                  "cal-day",
                  isFrom && "is-from",
                  (isTo || (!to && day === preview)) && "is-to",
                  from && preview && day > from && day < preview && "is-inside",
                  isFrom && preview && "has-range",
                  day === today && "is-today",
                  taken && "is-taken",
                  day < today && "is-past",
                ].filter(Boolean).join(" ");
                return (
                  <button
                    key={day}
                    type="button"
                    className={cls}
                    data-day={day}
                    style={i === 0 ? { gridColumnStart: weekdayIndex(day) + 1 } : undefined}
                    tabIndex={day === tabbable ? 0 : -1}
                    aria-disabled={!ok}
                    aria-pressed={isFrom || isTo}
                    aria-label={`${formatLongDate(day)}${taken ? ", no disponible" : ""}${isFrom ? ", llegada" : ""}${isTo ? ", salida" : ""}`}
                    onClick={() => pick(day)}
                    onMouseEnter={() => setHover(day)}
                    onFocus={() => setCursor(day)}
                  >
                    <span>{Number(day.slice(8))}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {blocked && blocked.size > 0 && <p className="cal-legend"><i /> Noches ya reservadas</p>}
    </div>
  );
}
