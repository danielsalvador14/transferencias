// Utilidades de color, contraste y temas de la hoja.
import type { SheetColors } from './types';

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export const isHexColor = (v: unknown): v is string => typeof v === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Mezcla un color con otro (t = 0..1). */
export function mix(a: string, b: string, t: number): string {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/** Texto blanco salvo que el fondo sea demasiado claro. */
export function readableText(bg: string, dark = '#111827'): string {
  return contrast(bg, '#ffffff') >= 2.6 ? '#ffffff' : dark;
}

/** Acerca `fg` al negro o al blanco hasta lograr el contraste mínimo contra `bg`. */
export function ensureContrast(fg: string, bg: string, min = 4.5): string {
  if (contrast(fg, bg) >= min) return fg;
  const target = luminance(bg) > 0.35 ? '#000000' : '#ffffff';
  for (let t = 0.1; t <= 1.001; t += 0.1) {
    const c = mix(fg, target, t);
    if (contrast(c, bg) >= min) return c;
  }
  return target;
}

/** Contraste mínimo entre los módulos del QR y el blanco para que los lectores lo vean bien. */
export const QR_MIN_CONTRAST = 7;

export interface Theme {
  name: string;
  colors: SheetColors;
}

/** Temas fijos de la hoja (fondo claro: se imprimen bien en cualquier impresora). */
export const THEMES: readonly Theme[] = [
  { name: 'Verde confianza', colors: { pageBg: '#ffffff', accent: '#0f766e', text: '#0f172a', muted: '#475569', cardBg: '#f0fdfa' } },
  { name: 'Azul banco', colors: { pageBg: '#ffffff', accent: '#1d4ed8', text: '#0f172a', muted: '#475569', cardBg: '#eff6ff' } },
  { name: 'Vino', colors: { pageBg: '#ffffff', accent: '#9f1239', text: '#1c1917', muted: '#57534e', cardBg: '#fff1f2' } },
  { name: 'Naranja tianguis', colors: { pageBg: '#fffbeb', accent: '#c2410c', text: '#1c1917', muted: '#57534e', cardBg: '#ffedd5' } },
  { name: 'Morado', colors: { pageBg: '#ffffff', accent: '#6d28d9', text: '#1e1b4b', muted: '#4b5563', cardBg: '#f5f3ff' } },
  { name: 'Blanco y negro', colors: { pageBg: '#ffffff', accent: '#111827', text: '#111827', muted: '#4b5563', cardBg: '#f3f4f6' } },
];

export const THEME_NAMES = THEMES.map((t) => t.name);
