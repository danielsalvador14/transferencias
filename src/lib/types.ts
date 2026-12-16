// Modelo de dominio de la hoja de transferencia. Los valores que llegan de fuera
// (.json, localStorage, SVG) se sanean en config.ts antes de tomar estas formas.

// ---- Hoja ----
export type PagePresetId = 'carta' | 'oficio-mx' | 'custom';

/** Medidas de la hoja en cm. */
export interface Page {
  preset: PagePresetId;
  w: number;
  h: number;
  margin: number;
}

export type ExportDpi = 360 | 720;

// ---- Imágenes ----
/** Imagen subida por el usuario (ya saneada). */
export type Logo = { kind: 'svg'; markup: string; name: string } | { kind: 'img'; src: string; name: string };

export interface Images {
  /** Logo del encabezado. */
  logo: Logo | null;
  /** Imagen propia para el centro del QR. */
  qrIcon: Logo | null;
}

export type ImageKey = keyof Images;

// ---- Datos bancarios ----
/** Agrupación visual de la CLABE en la hoja (el QR siempre lleva los 18 dígitos juntos). */
export type ClabeGrouping = 'bank' | 'fours' | 'none';

export interface Account {
  holder: string;
  bank: string;
  clabe: string;
  clabeGrouping: ClabeGrouping;
  /** Nota bajo la CLABE cuando se muestra agrupada (ej. «escríbela toda junta»). Vacía = sin nota. */
  clabeNote: string;
  accountNumber: string;
  showAccount: boolean;
  card: string;
  showCard: boolean;
}

// ---- Concepto ----
export type ConceptOrder = 'date-name' | 'name-date';
/** `day-month` = "15 DIC"; `day-month-year` = "15 DIC 26". */
export type ConceptDateStyle = 'day-month' | 'day-month-year';

export interface Concept {
  order: ConceptOrder;
  dateStyle: ConceptDateStyle;
  exampleName: string;
  /** Texto fijo opcional al inicio (ej. una palabra del negocio). */
  prefix: string;
  /** Instrucción que acompaña al ejemplo en la hoja. */
  instruction: string;
  /** Nota bajo el ejemplo (ej. «sin acentos ni ñ»). Vacía = sin nota. */
  note: string;
}

// ---- QR ----
/** Imagen del centro del QR: ícono prediseñado, imagen subida o ninguna. */
export type QrIconSource = 'preset' | 'upload' | 'none';
export type QrPresetId = 'calcetin' | 'bolsa' | 'corazon' | 'estrella' | 'banco';
/**
 * Qué entrega el QR: `link` = enlace a la página «copiar» (CLABE y titular, con botones
 * para copiar); `clabe` = solo los 18 dígitos (sin internet, pero cada celular decide qué hacer).
 */
export type QrContent = 'link' | 'clabe';

export interface QrCfg {
  show: boolean;
  content: QrContent;
  sizeCm: number;
  color: string;
  iconSource: QrIconSource;
  preset: QrPresetId;
  iconColor: string;
  /** Recolorear el SVG subido con `iconColor`. */
  recolor: boolean;
  /** Ancho del recuadro central en % del ancho del QR. */
  iconPct: number;
  caption: string;
}

// ---- Encabezado ----
export interface HeaderCfg {
  businessName: string;
  title: string;
  showLogo: boolean;
  logoHeightCm: number;
}

// ---- Instrucciones ----
export interface StepsCfg {
  show: boolean;
  title: string;
  items: string[];
}

// ---- Estilo ----
export interface SheetColors {
  pageBg: string;
  accent: string;
  text: string;
  muted: string;
  cardBg: string;
}

export interface Settings {
  page: Page;
  exportDpi: ExportDpi;
  account: Account;
  concept: Concept;
  qr: QrCfg;
  header: HeaderCfg;
  steps: StepsCfg;
  footer: string;
  colors: SheetColors;
  themeName: string;
  titleFont: string;
  bodyFont: string;
  /** Escala general del texto (1 = 100 %). */
  textScale: number;
}
