import type { ExportDpi, Page, PagePresetId } from './types';

// Todas las medidas físicas en centímetros.
export const CSS_DPI = 96; // 1in CSS = 96px
export const CM_TO_PX = CSS_DPI / 2.54;

/** Resoluciones de exportación: 360 DPI y su doble. */
export const EXPORT_DPI_OPTIONS: readonly ExportDpi[] = [360, 720];
export const DEFAULT_EXPORT_DPI: ExportDpi = 360;

export const isExportDpi = (v: unknown): v is ExportDpi => (EXPORT_DPI_OPTIONS as readonly unknown[]).includes(v);

/** Lado máximo del PNG: html-to-image reduce la imagen sin avisar si lo supera. */
export const MAX_EXPORT_SIDE = 16384;

/** true si el PNG saldría reducido y, por lo tanto, no abriría a tamaño real. */
export const exceedsCanvasLimit = ({ w, h }: { w: number; h: number }): boolean => w > MAX_EXPORT_SIDE || h > MAX_EXPORT_SIDE;

export interface PagePreset {
  id: PagePresetId;
  label: string;
  w: number | null;
  h: number | null;
}

export const PAGE_PRESETS: readonly PagePreset[] = [
  { id: 'carta', label: 'Carta', w: 21.59, h: 27.94 },
  { id: 'oficio-mx', label: 'Oficio México', w: 21.59, h: 34.0 },
  { id: 'custom', label: 'Personalizado', w: null, h: null },
];

export const PAGE_LIMITS = { minW: 10, maxW: 60, minH: 15, maxH: 80, maxMargin: 3 };

export const DEFAULT_PAGE: Page = { preset: 'carta', w: 21.59, h: 27.94, margin: 1 };

/** Tamaño mínimo impreso del QR (cm) para que se lea bien con cualquier celular. */
export const QR_MIN_CM = 4;

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

export interface Geometry {
  sheet: Page;
  usable: { w: number; h: number };
  sheetPx: { w: number; h: number };
  exportDpi: ExportDpi;
  exportPx: { w: number; h: number };
  /** Lado máximo del QR en cm para que quepa con su texto en el área útil. */
  qrMaxCm: number;
}

/** Geometría de la hoja a partir de settings.page ({ w, h, margin } en cm) y la resolución de exportación. */
export function getGeometry(page: Page, dpi: ExportDpi = DEFAULT_EXPORT_DPI): Geometry {
  const usable = { w: page.w - page.margin * 2, h: page.h - page.margin * 2 };
  return {
    sheet: page,
    usable,
    exportDpi: dpi,
    sheetPx: { w: page.w * CM_TO_PX, h: page.h * CM_TO_PX },
    exportPx: { w: Math.round((page.w / 2.54) * dpi), h: Math.round((page.h / 2.54) * dpi) },
    qrMaxCm: Math.max(QR_MIN_CM, Math.min(usable.w * 0.5, usable.h * 0.4)),
  };
}

/** Valida/corrige una página (para configuraciones cargadas). */
export function sanitizePage(page: Partial<Record<keyof Page, unknown>>): Page {
  const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const w = clamp(num(page.w, DEFAULT_PAGE.w), PAGE_LIMITS.minW, PAGE_LIMITS.maxW);
  const h = clamp(num(page.h, DEFAULT_PAGE.h), PAGE_LIMITS.minH, PAGE_LIMITS.maxH);
  const margin = clamp(num(page.margin, DEFAULT_PAGE.margin), 0, Math.min(PAGE_LIMITS.maxMargin, w / 4, h / 4));
  const wanted = page.preset === undefined ? DEFAULT_PAGE.preset : page.preset;
  const preset = PAGE_PRESETS.find((x) => x.id === wanted)?.id ?? 'custom';
  return { preset, w, h, margin };
}
