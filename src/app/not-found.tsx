import Link from "next/link";
import { Rombo } from "@/components/marks";

export default function NotFound() {
  return (
    <section className="lost">
      <Rombo />
      <h1>Esta página no existe</h1>
      <p className="lead">Puede que el enlace haya cambiado.</p>
      <Link className="btn btn-cal" href="/">Ir al inicio</Link>
    </section>
  );
}
