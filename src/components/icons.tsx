import type { SVGProps } from "react";

const base = (d: string) =>
  function Icon(props: SVGProps<SVGSVGElement>) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
        <path d={d} />
      </svg>
    );
  };

export const ArrowLeft = base("M19 12H5m6-6-6 6 6 6");
export const ArrowRight = base("M5 12h14m-6-6 6 6-6 6");
export const Minus = base("M5 12h14");
export const Plus = base("M5 12h14M12 5v14");
export const Menu = base("M4 8h16M4 16h16");
export const Close = base("M6 6l12 12M18 6 6 18");
export const Lock = base("M7 11V7a5 5 0 0 1 10 0v4M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Z");
export const Check = base("m5 12.5 4.5 4.5L19 7.5");
