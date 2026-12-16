// Ejemplo de concepto para la transferencia: identifica la compra por su fecha
// (y el nombre de quien paga). SPEI admite hasta 40 caracteres en el concepto.
import type { Concept } from './types';

export const CONCEPT_MAX = 40;

const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

/**
 * Deja el texto como lo aceptan todos los bancos: mayúsculas, sin acentos ni "Ñ"
 * (Ñ → N) y solo letras, números y espacios.
 */
export function speiText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function conceptDate(date: Date, style: Concept['dateStyle']): string {
  const base = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
  return style === 'day-month-year' ? `${base} ${String(date.getFullYear()).slice(-2)}` : base;
}

export interface ConceptPart {
  /** Etiqueta pequeña bajo la pieza (ej. "FECHA"); vacía para el texto fijo. */
  label: string;
  text: string;
}

/** Piezas del ejemplo en el orden elegido (el texto fijo va siempre al inicio). */
export function conceptParts(c: Concept, date: Date): ConceptPart[] {
  const parts: ConceptPart[] = [];
  const prefix = speiText(c.prefix);
  if (prefix) parts.push({ label: '', text: prefix });
  const fecha = { label: 'Fecha de compra', text: conceptDate(date, c.dateStyle) };
  const nombre = { label: 'Tu nombre', text: speiText(c.exampleName) || 'JUAN' };
  parts.push(...(c.order === 'date-name' ? [fecha, nombre] : [nombre, fecha]));
  return parts;
}

export const conceptExample = (c: Concept, date: Date): string =>
  conceptParts(c, date)
    .map((p) => p.text)
    .join(' ');
