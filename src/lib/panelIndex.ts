// Índice del panel izquierdo: secciones de la galería, ajustes buscables y motor de búsqueda.
// Cada `label` de SETTINGS_INDEX debe coincidir con el texto de la etiqueta del control
// (atributo `data-setting-label`, ver `anchor` en components/ui.tsx) para poder saltar a él.

export type PanelSectionId = 'account' | 'concept' | 'qr' | 'header' | 'steps' | 'style' | 'page' | 'config';

export interface PanelSectionMeta {
  id: PanelSectionId;
  title: string;
  description: string;
  /** Sinónimos para el buscador. */
  keywords: string;
}

export const PANEL_SECTIONS: readonly PanelSectionMeta[] = [
  { id: 'account', title: 'Datos bancarios', description: 'Titular, banco, CLABE, cuenta y tarjeta', keywords: 'clabe banco titular cuenta tarjeta spei interbancaria' },
  { id: 'concept', title: 'Concepto', description: 'Ejemplo de concepto con fecha y nombre', keywords: 'referencia motivo fecha nombre ejemplo' },
  { id: 'qr', title: 'Código QR', description: 'QR con la CLABE e ícono al centro', keywords: 'qr codigo escanear camara icono centro' },
  { id: 'header', title: 'Encabezado y logo', description: 'Nombre del negocio, título y logo', keywords: 'logo negocio titulo marca' },
  { id: 'steps', title: 'Instrucciones', description: 'Pasos para pagar y mensaje final', keywords: 'pasos como pagar ayuda pie gracias' },
  { id: 'style', title: 'Colores y fuentes', description: 'Temas, colores, tipografía y tamaño', keywords: 'color tema paleta fuente letra tipografia' },
  { id: 'page', title: 'Hoja y margen', description: 'Carta u oficio y margen exterior', keywords: 'pagina papel carta oficio tamaño margen impresion' },
  { id: 'config', title: 'Configuración', description: 'Guardar, cargar o restablecer todo', keywords: 'json guardar cargar respaldo importar exportar restablecer' },
];

export const sectionMeta = (id: PanelSectionId): PanelSectionMeta => PANEL_SECTIONS.find((s) => s.id === id) ?? PANEL_SECTIONS[0];

export interface SettingEntry {
  section: PanelSectionId;
  /** Texto exacto de la etiqueta del control en el panel. */
  label: string;
  /** Aclaración que se muestra en el resultado (ej. "solo con imagen propia"). */
  hint?: string;
  keywords?: string;
}

const t = (section: PanelSectionId, label: string, keywords?: string, hint?: string): SettingEntry => ({ section, label, keywords, hint });

export const SETTINGS_INDEX: readonly SettingEntry[] = [
  // Datos bancarios
  t('account', 'Titular', 'nombre beneficiario'),
  t('account', 'Banco', 'institucion'),
  t('account', 'CLABE interbancaria', 'clabe 18 digitos verificador'),
  t('account', 'Agrupar CLABE', 'espacios bloques formato'),
  t('account', 'Nota bajo la CLABE', 'junta sin espacios aviso escribir', 'Con la CLABE agrupada'),
  t('account', 'Mostrar número de cuenta', 'cuenta'),
  t('account', 'Número de cuenta', 'cuenta', 'Con «Mostrar número de cuenta»'),
  t('account', 'Mostrar tarjeta', 'tarjeta debito deposito oxxo'),
  t('account', 'Número de tarjeta', 'tarjeta debito luhn', 'Con «Mostrar tarjeta»'),

  // Concepto
  t('concept', 'Orden del concepto', 'fecha nombre primero'),
  t('concept', 'Formato de fecha', 'dia mes año'),
  t('concept', 'Nombre de ejemplo', 'juan cliente'),
  t('concept', 'Texto fijo al inicio', 'prefijo palabra negocio'),
  t('concept', 'Instrucción del concepto', 'texto explicacion'),
  t('concept', 'Nota del concepto', 'acentos ñ enie aviso'),

  // QR
  t('qr', 'Mostrar QR', 'codigo ocultar'),
  t('qr', 'Contenido del QR', 'enlace link pagina copiar clabe titular nombre internet'),
  t('qr', 'Tamaño del QR', 'cm medida'),
  t('qr', 'Color del QR', 'modulos negro'),
  t('qr', 'Centro del QR', 'icono imagen logo ninguno'),
  t('qr', 'Íconos prediseñados', 'calcetin tines bolsa corazon estrella banco', 'Con centro «Ícono»'),
  t('qr', 'Imagen propia (.svg o .png)', 'subir archivo logo', 'Con centro «Imagen propia»'),
  t('qr', 'Recolorear SVG', 'color icono', 'Con centro «Imagen propia»'),
  t('qr', 'Color del ícono', 'color centro'),
  t('qr', 'Tamaño del centro', 'icono porcentaje'),
  t('qr', 'Texto bajo el QR', 'leyenda escanea'),

  // Encabezado
  t('header', 'Nombre del negocio', 'empresa tienda'),
  t('header', 'Título', 'encabezado'),
  t('header', 'Mostrar logo', 'ocultar'),
  t('header', 'Logo (.svg o .png)', 'subir archivo marca'),
  t('header', 'Altura del logo', 'tamaño cm'),

  // Instrucciones
  t('steps', 'Mostrar instrucciones', 'pasos ocultar'),
  t('steps', 'Título de las instrucciones', 'como pagar'),
  t('steps', 'Pasos', 'agregar quitar ordenar'),
  t('steps', 'Mensaje final', 'pie gracias'),

  // Estilo
  t('style', 'Temas', 'paleta colores combinacion'),
  t('style', 'Fondo de la hoja', 'color pagina'),
  t('style', 'Color principal', 'acento color'),
  t('style', 'Texto', 'color letra'),
  t('style', 'Texto secundario', 'color etiquetas gris'),
  t('style', 'Fondo de tarjetas', 'color recuadros'),
  t('style', 'Fuente de títulos', 'tipografia letra'),
  t('style', 'Fuente del texto', 'tipografia letra'),
  t('style', 'Tamaño del texto', 'escala letra grande'),

  // Hoja
  t('page', 'Tamaño de hoja', 'papel carta oficio medida personalizado'),
  t('page', 'Ancho', 'medida personalizado mm', 'Con tamaño personalizado'),
  t('page', 'Alto', 'medida personalizado mm', 'Con tamaño personalizado'),
  t('page', 'Margen exterior (4 lados)', 'margen borde impresion'),

  // Configuración
  t('config', 'Archivo de configuración', 'json descargar cargar guardar respaldo'),
];

/** Acción ejecutable desde el buscador (la define el panel con sus handlers). */
export interface QuickAction {
  id: string;
  label: string;
  keywords?: string;
  section?: PanelSectionId;
  run: () => void;
}

export type SearchResult =
  | { kind: 'action'; action: QuickAction; score: number }
  | { kind: 'section'; section: PanelSectionMeta; score: number }
  | { kind: 'setting'; entry: SettingEntry; score: number };

/** Minúsculas y sin acentos, para buscar "dias" y encontrar "Días". */
export const normalizeText = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

/**
 * Puntaje de coincidencia (menor = mejor) o null si no coincide.
 * Todas las palabras de la búsqueda deben aparecer en la etiqueta, la sección o los sinónimos.
 */
function score(query: string, words: string[], label: string, extra: string): number | null {
  const l = normalizeText(label);
  const hay = `${l} ${normalizeText(extra)}`;
  if (!words.every((w) => hay.includes(w))) return null;
  if (l.startsWith(query)) return 0;
  if (words.every((w) => l.includes(w))) return 1;
  return 2;
}

const MAX_RESULTS = 60;

/**
 * Busca secciones, acciones rápidas y ajustes. El orden de salida es el de presentación:
 * secciones, acciones y ajustes agrupados por sección (los grupos con mejor puntaje primero).
 */
export function searchPanel(rawQuery: string, actions: readonly QuickAction[]): SearchResult[] {
  const query = normalizeText(rawQuery);
  const words = query.split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  const byScore = <T extends { score: number }>(a: T, b: T) => a.score - b.score;

  const sections: SearchResult[] = PANEL_SECTIONS.flatMap((section) => {
    const s = score(query, words, section.title, `${section.description} ${section.keywords}`);
    return s === null ? [] : [{ kind: 'section' as const, section, score: s }];
  }).sort(byScore);

  const quick: SearchResult[] = actions
    .flatMap((action) => {
      // Solo etiqueta y sinónimos: con el título de la sección, "color" traería todas las paletas
      const s = score(query, words, action.label, action.keywords ?? '');
      return s === null ? [] : [{ kind: 'action' as const, action, score: s }];
    })
    .sort(byScore);

  const settings = SETTINGS_INDEX.flatMap((entry) => {
    const s = score(query, words, entry.label, `${entry.keywords ?? ''} ${sectionMeta(entry.section).title} ${entry.hint ?? ''}`);
    return s === null ? [] : [{ kind: 'setting' as const, entry, score: s }];
  });
  // Agrupa por sección, ordenando los grupos por su mejor puntaje (y por el orden del panel si empatan)
  const groupOrder = PANEL_SECTIONS.map((sec, i) => ({
    id: sec.id,
    i,
    best: Math.min(...settings.filter((r) => r.entry.section === sec.id).map((r) => r.score)),
  }))
    .filter((g) => Number.isFinite(g.best))
    .sort((a, b) => a.best - b.best || a.i - b.i);
  const grouped: SearchResult[] = groupOrder.flatMap((g) => settings.filter((r) => r.entry.section === g.id).sort(byScore));

  return [...sections, ...quick, ...grouped].slice(0, MAX_RESULTS);
}
