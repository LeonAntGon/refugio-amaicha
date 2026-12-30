import sizes from "./photo-sizes.json";

export type Photo = { src: string; alt: string; w: number; h: number };

export const photo = (name: keyof typeof sizes, alt: string): Photo => ({ src: `/img/${name}.webp`, alt, ...sizes[name] });
