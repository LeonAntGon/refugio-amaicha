import logo from "@/data/logo.json";

const { refugio, rombo, amaicha } = logo;
const [w, h] = rombo.box;

/** Los trazos del logo se definen una sola vez por página; el resto los reutiliza con <use>. */
export function MarkSprite() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <symbol id="rombo" viewBox={`0 0 ${w} ${h}`}><path fillRule="evenodd" d={rombo.d} /></symbol>
      <symbol id="nombre" viewBox="0 0 327 122">
        <path fillRule="evenodd" d={refugio.d} transform="translate(0 0)" />
        <path fillRule="evenodd" d={amaicha.d} transform="translate(0 49)" />
      </symbol>
    </svg>
  );
}

export const Rombo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox={`0 0 ${w} ${h}`} fill="currentColor" aria-hidden="true" focusable="false"><use href="#rombo" /></svg>
);

export const Wordmark = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 327 122" fill="currentColor" aria-hidden="true" focusable="false"><use href="#nombre" /></svg>
);

/** Placa con el número de la casa, como la que hay junto a cada puerta. */
export const Plaque = ({ n, className = "" }: { n: number; className?: string }) => (
  <span className={`plaque ${className}`} aria-hidden="true"><b>{n}</b></span>
);
