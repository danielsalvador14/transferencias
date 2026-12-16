// QR como trazo SVG (nítido a cualquier DPI). Usa corrección de errores H (~30 %)
// para que el recuadro del centro no impida leerlo.
import { create } from 'qrcode';

/** Margen blanco alrededor del código, en módulos (el estándar pide 4). */
export const QUIET_ZONE = 4;

/** Por encima de esta fracción de módulos tapados, el QR deja de ser confiable. */
export const MAX_COVERED = 0.09;

/**
 * Tamaño máximo del recuadro central (% del ancho del QR). Probado con jsQR sobre una
 * CLABE (QR versión 2, 25 módulos): hasta 26 % tapa el 7.8 % y se lee aunque el centro
 * quede todo negro; con 30 % tapa el 13 % y deja de leerse. Con el enlace a la página
 * «copiar» (versión 8 a 11) se leyó hasta con 30 %: el límite lo pone la CLABE sola.
 */
export const QR_ICON_MAX_PCT = 26;

/**
 * Lado mínimo recomendado de cada módulo impreso (mm). Con el enlace a la página «copiar»
 * el QR pasa de la versión 2 (25 módulos) a la 8–11 (49–61): a igual tamaño, módulos más chicos.
 */
export const QR_MIN_MODULE_MM = 0.6;

export interface QrMatrix {
  /** Lado del símbolo en módulos, sin la zona blanca. */
  size: number;
  /** Trazo de los módulos oscuros, en coordenadas de módulo (con la zona blanca). */
  path: string;
  /** Recuadro libre del centro en módulos (con la zona blanca), o null sin ícono. */
  hole: { x: number; w: number } | null;
  /** Fracción de módulos del símbolo que quedan bajo el recuadro central. */
  covered: number;
}

/**
 * Genera el QR de `text`. Con `holePct` > 0 deja libre un cuadrado centrado
 * (alineado a módulos y del mismo número impar de módulos por lado) para el ícono.
 */
export function buildQr(text: string, holePct: number): QrMatrix {
  const { modules } = create(text, { errorCorrectionLevel: 'H' });
  const size = modules.size;

  let hole: QrMatrix['hole'] = null;
  let lo = Infinity;
  let hi = -Infinity;
  if (holePct > 0) {
    let w = Math.max(3, Math.round((size * holePct) / 100));
    if (w % 2 !== size % 2) w += 1; // mismo centro que el símbolo
    lo = (size - w) / 2;
    hi = lo + w - 1;
    hole = { x: lo + QUIET_ZONE, w };
  }

  let d = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!modules.get(r, c)) continue;
      if (r >= lo && r <= hi && c >= lo && c <= hi) {
        continue;
      }
      d += `M${c + QUIET_ZONE} ${r + QUIET_ZONE}h1v1h-1z`;
    }
  }
  const covered = hole ? (hole.w * hole.w) / (size * size) : 0;
  return { size, path: d, hole, covered };
}
