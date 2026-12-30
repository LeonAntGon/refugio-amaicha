"use client";

import { useEffect, useState } from "react";
import { getCabanas, zenttEnabled, type ZenttCabana } from "./zentt";

// Un solo pedido por visita, aunque haya más de un formulario.
let request: Promise<ZenttCabana[]> | undefined;

/** Alojamientos dados de alta en Zentt (por slug). Vacío mientras no haya cuenta o si Zentt no responde. */
export function useZenttUnits(): ZenttCabana[] {
  const [list, setList] = useState<ZenttCabana[]>([]);
  useEffect(() => {
    if (!zenttEnabled) return;
    let active = true;
    request ??= getCabanas();
    request.then((next) => active && setList(next), () => { request = undefined; });
    return () => { active = false; };
  }, []);
  return list;
}
