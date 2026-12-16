import { DEFAULT_SETTINGS, isRecord, mergeDeep } from './defaults';
import { sanitizeSvg } from './svg';
import { isExportDpi, sanitizePage } from './dimensions';
import { isHexColor } from './colors';
import { FONT_NAMES } from './fonts';
import { QR_PRESET_IDS } from './qrIcons';
import { QR_ICON_MAX_PCT } from './qr';
import type { Images, Logo, SheetColors, Settings } from './types';

export const CONFIG_APP = 'transferencias';
export const CONFIG_VERSION = 1;

/** Máximo de pasos en las instrucciones. */
export const MAX_STEPS = 6;

const isDataImage = (v: unknown): v is string =>
  typeof v === 'string' && /^data:image\/(png|jpe?g|gif|webp|svg\+xml|avif|bmp);base64,/i.test(v);

/** Devuelve `v` si pertenece al conjunto permitido; si no, el valor por defecto. */
function oneOf<T extends string>(v: string, allowed: readonly T[], def: T): T {
  return (allowed as readonly string[]).includes(v) ? (v as T) : def;
}

const clamp = (v: number, a: number, b: number, def: number): number => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : def);
const text = (v: string, max: number): string => v.slice(0, max);

function sanitizeColors(c: SheetColors, def: SheetColors): SheetColors {
  const out = { ...c };
  for (const k of Object.keys(def) as (keyof SheetColors)[]) if (!isHexColor(out[k])) out[k] = def[k];
  return out;
}

/** Completa con valores por defecto y corrige datos inválidos (sirve para versiones viejas o futuras). */
export function normalizeSettings(raw: unknown): Settings {
  const D = DEFAULT_SETTINGS;
  const s = mergeDeep(D, raw);

  s.page = sanitizePage(s.page);
  if (!isExportDpi(s.exportDpi)) s.exportDpi = D.exportDpi;

  const a = s.account;
  s.account = {
    ...a,
    holder: text(a.holder, 80),
    bank: text(a.bank, 60),
    clabe: text(a.clabe, 30),
    clabeNote: text(a.clabeNote, 60),
    accountNumber: text(a.accountNumber, 30),
    card: text(a.card, 30),
    clabeGrouping: oneOf(a.clabeGrouping, ['bank', 'fours', 'none'], D.account.clabeGrouping),
  };

  const c = s.concept;
  s.concept = {
    order: oneOf(c.order, ['date-name', 'name-date'], D.concept.order),
    dateStyle: oneOf(c.dateStyle, ['day-month', 'day-month-year'], D.concept.dateStyle),
    exampleName: text(c.exampleName, 20),
    prefix: text(c.prefix, 20),
    instruction: text(c.instruction, 120),
    note: text(c.note, 60),
  };

  const q = s.qr;
  s.qr = {
    ...q,
    content: oneOf(q.content, ['link', 'clabe'], D.qr.content),
    sizeCm: clamp(q.sizeCm, 3, 15, D.qr.sizeCm),
    color: isHexColor(q.color) ? q.color : D.qr.color,
    iconColor: isHexColor(q.iconColor) ? q.iconColor : D.qr.iconColor,
    iconSource: oneOf(q.iconSource, ['preset', 'upload', 'none'], D.qr.iconSource),
    preset: oneOf(q.preset, QR_PRESET_IDS, D.qr.preset),
    iconPct: clamp(q.iconPct, 12, QR_ICON_MAX_PCT, D.qr.iconPct),
    caption: text(q.caption, 80),
  };

  s.header = {
    ...s.header,
    businessName: text(s.header.businessName, 60),
    title: text(s.header.title, 60),
    logoHeightCm: clamp(s.header.logoHeightCm, 1, 5, D.header.logoHeightCm),
  };

  // mergeDeep no toca arreglos: se validan aquí
  const rawSteps = isRecord(raw) && isRecord(raw.steps) ? raw.steps.items : undefined;
  s.steps = {
    ...s.steps,
    title: text(s.steps.title, 60),
    items: Array.isArray(rawSteps)
      ? rawSteps
          .filter((x): x is string => typeof x === 'string')
          .slice(0, MAX_STEPS)
          .map((x) => text(x, 200))
      : [...D.steps.items],
  };

  s.footer = text(s.footer, 120);
  s.colors = sanitizeColors(s.colors, D.colors);
  s.themeName = text(s.themeName, 40);
  s.titleFont = oneOf(s.titleFont, FONT_NAMES, D.titleFont);
  s.bodyFont = oneOf(s.bodyFont, FONT_NAMES, D.bodyFont);
  s.textScale = clamp(s.textScale, 0.7, 1.4, D.textScale);
  return s;
}

/** Valida una imagen guardada (archivo .json o localStorage); el SVG se vuelve a limpiar (lanza si es inválido). */
export function sanitizeLogo(logo: unknown): Logo | null {
  if (!isRecord(logo)) return null;
  const name = String(logo.name ?? 'imagen').slice(0, 120);
  if (logo.kind === 'svg' && typeof logo.markup === 'string') return { kind: 'svg', markup: sanitizeSvg(logo.markup), name };
  if (logo.kind === 'img' && isDataImage(logo.src)) return { kind: 'img', src: logo.src, name };
  return null;
}

export interface ConfigFile {
  app: typeof CONFIG_APP;
  version: number;
  exportedAt: string;
  settings: Settings;
  images: Images;
}

export function buildConfig(settings: Settings, images: Images): ConfigFile {
  return { app: CONFIG_APP, version: CONFIG_VERSION, exportedAt: new Date().toISOString(), settings, images };
}

export interface ParsedConfig {
  settings: Settings;
  images: Partial<Images>;
}

/** Devuelve { settings, images } listos para aplicar, o lanza un Error con mensaje para el usuario. */
export function parseConfig(raw: string): ParsedConfig {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  if (!isRecord(data) || data.app !== CONFIG_APP || !isRecord(data.settings)) {
    throw new Error('Este archivo no es una configuración de Datos para transferencia.');
  }
  const images: Partial<Images> = {};
  const rawImages = isRecord(data.images) ? data.images : null;
  for (const k of ['logo', 'qrIcon'] as const) {
    if (rawImages && k in rawImages) images[k] = sanitizeLogo(rawImages[k]);
  }
  return { settings: normalizeSettings(data.settings), images };
}

export function downloadJson(obj: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
