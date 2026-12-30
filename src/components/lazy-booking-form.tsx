"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import type { BookingForm as Form } from "./booking-form";

const placeholder = <p className="note" role="status">Cargando el calendario…</p>;
const BookingForm = dynamic(() => import("./booking-form").then((m) => m.BookingForm), { ssr: false, loading: () => placeholder });

/** El formulario (con la librería de teléfonos) se descarga cuando la visita se acerca o cuando la página ya terminó de cargar. */
export function LazyBookingForm(props: ComponentProps<typeof Form>) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => setReady(true);
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && load(), { rootMargin: "800px" });
    if (ref.current) io.observe(ref.current);
    const timer = setTimeout(load, 2500);
    return () => { io.disconnect(); clearTimeout(timer); };
  }, []);

  // .form-slot reserva el alto real del formulario en cada ancho, para que nada salte al aparecer.
  return <div ref={ref} className="form-slot">{ready ? <BookingForm {...props} /> : placeholder}</div>;
}
