import { DEFAULT_EXPORT_DPI, DEFAULT_PAGE } from './dimensions';
import { THEMES } from './colors';
import type { Settings } from './types';

/**
 * Valores de fábrica. Son DATOS DE EJEMPLO (el repositorio es público): los datos
 * reales se capturan en la app y viven solo en el navegador o en el .json del usuario.
 * La CLABE de ejemplo tiene un dígito verificador válido.
 */
export const DEFAULT_SETTINGS: Settings = {
  page: DEFAULT_PAGE,
  exportDpi: DEFAULT_EXPORT_DPI,
  account: {
    holder: 'NOMBRE DEL TITULAR',
    bank: 'BBVA México',
    clabe: '012180000012345674',
    clabeGrouping: 'bank',
    clabeNote: 'Escríbela toda junta, sin espacios',
    accountNumber: '0012345678',
    showAccount: false,
    card: '',
    showCard: false,
  },
  concept: {
    order: 'date-name',
    dateStyle: 'day-month',
    exampleName: 'JUAN',
    prefix: '',
    instruction: 'Escribe la fecha de tu compra y tu nombre',
    note: 'Sin acentos ni ñ (escribe N)',
  },
  qr: {
    show: true,
    content: 'link',
    sizeCm: 6.5,
    color: '#111827',
    iconSource: 'preset',
    preset: 'calcetin',
    iconColor: '#0f766e',
    recolor: false,
    iconPct: 22,
    caption: 'Escanea para copiar la CLABE',
  },
  header: {
    businessName: 'Mi negocio',
    title: 'Datos para transferencia',
    showLogo: true,
    logoHeightCm: 2.2,
  },
  steps: {
    show: true,
    title: '¿Cómo pagar?',
    items: [
      'Abre la app de tu banco y elige «Transferir» a otro banco (SPEI).',
      'Escanea el QR para copiar la CLABE, o escríbela toda junta, sin espacios.',
      'En el concepto escribe la fecha de tu compra y tu nombre, sin acentos ni ñ.',
      'Muéstranos el comprobante al terminar.',
    ],
  },
  footer: '¡Gracias por tu compra!',
  colors: THEMES[0].colors,
  themeName: THEMES[0].name,
  titleFont: 'Montserrat',
  bodyFont: 'Inter',
  textScale: 1,
};

export type UnknownRecord = Record<string, unknown>;

export const isRecord = (v: unknown): v is UnknownRecord => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

/**
 * Fusiona configuración guardada sobre los valores por defecto (tolerante a versiones viejas).
 * Solo conserva claves conocidas y valores del mismo tipo primitivo que el valor por defecto;
 * los arreglos y los valores de un conjunto cerrado (uniones de texto) se validan después
 * en normalizeSettings.
 */
export function mergeDeep<T extends object>(base: T, extra: unknown): T {
  if (!isRecord(extra)) return base;
  const src = base as UnknownRecord;
  const out: UnknownRecord = { ...src };
  for (const k of Object.keys(src)) {
    if (!(k in extra)) continue;
    const b = src[k];
    const e = extra[k];
    if (Array.isArray(b)) continue;
    out[k] = isRecord(b) ? mergeDeep(b, e) : typeof e === typeof b ? e : b;
  }
  return out as T;
}
