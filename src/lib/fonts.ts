// Google Fonts auto-hospedadas (Fontsource, subconjunto latino: incluye á é í ó ú ñ ¿ ¡).
// Al servirse desde el mismo origen, html-to-image puede incrustarlas en el PNG sin problemas de CORS.
// html-to-image solo incrusta las familias que realmente se usan en la hoja.
import '@fontsource/montserrat/latin-400.css';
import '@fontsource/montserrat/latin-600.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-800.css';
import '@fontsource/playfair-display/latin-400.css';
import '@fontsource/playfair-display/latin-700.css';
import '@fontsource/playfair-display/latin-900.css';
import '@fontsource/roboto-slab/latin-400.css';
import '@fontsource/roboto-slab/latin-600.css';
import '@fontsource/roboto-slab/latin-800.css';
import '@fontsource/bebas-neue/latin-400.css';

export interface FontDef {
  name: string;
  stack: string;
  regular: number;
  /** Peso para títulos y cifras. */
  bold: number;
  /** Peso para etiquetas y datos destacados. */
  strong: number;
}

export const FONTS: readonly FontDef[] = [
  { name: 'Montserrat', stack: '"Montserrat", Arial, sans-serif', regular: 400, bold: 800, strong: 600 },
  { name: 'Poppins', stack: '"Poppins", Arial, sans-serif', regular: 400, bold: 800, strong: 600 },
  { name: 'Inter', stack: '"Inter", Arial, sans-serif', regular: 400, bold: 800, strong: 600 },
  { name: 'Oswald', stack: '"Oswald", "Arial Narrow", sans-serif', regular: 400, bold: 700, strong: 600 },
  { name: 'Bebas Neue', stack: '"Bebas Neue", "Arial Narrow", sans-serif', regular: 400, bold: 400, strong: 400 },
  { name: 'Roboto Slab', stack: '"Roboto Slab", Georgia, serif', regular: 400, bold: 800, strong: 600 },
  { name: 'Playfair Display', stack: '"Playfair Display", Georgia, serif', regular: 400, bold: 900, strong: 700 },
];

export const FONT_NAMES = FONTS.map((f) => f.name);

export const getFont = (name: string): FontDef => FONTS.find((f) => f.name === name) ?? FONTS[0];
