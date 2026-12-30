"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { Close, Menu } from "./icons";
import { Rombo, Wordmark } from "./marks";

export function Header() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);
  return (
    <header className="header">
      <div className="wrap header-in">
        <Link href="/" className="brand" aria-label="Refugio Amaicha, inicio" onClick={close}>
          <Rombo className="brand-rombo" />
          <Wordmark className="brand-name" />
        </Link>
        <button ref={button} type="button" className="menu-btn" aria-expanded={open} aria-controls="menu" aria-label={open ? "Cerrar menú" : "Abrir menú"} onClick={() => setOpen((v) => !v)}>
          {open ? <Close /> : <Menu />}
        </button>
        <nav id="menu" className={`nav${open ? " is-open" : ""}`} aria-label="Principal">
          {site.nav.map((n) => <Link key={n.href} href={n.href} onClick={close}>{n.label}</Link>)}
          <Link className="btn btn-cal" href="/#reservar" onClick={close}>Elegir fechas</Link>
        </nav>
      </div>
    </header>
  );
}
