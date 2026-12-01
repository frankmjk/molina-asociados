import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const pen = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 0 });
export const formatSoles = (n: number) => `S/ ${pen.format(n)}`;
