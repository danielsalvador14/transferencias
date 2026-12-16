// Validación y formato de CLABE, cuenta y tarjeta (México).
import type { ClabeGrouping } from './types';

/** Deja solo los dígitos (quita espacios, guiones, puntos). */
export const digitsOnly = (s: string): string => s.replace(/\D/g, '');

const CLABE_WEIGHTS = [3, 7, 1];

/** Dígito verificador de una CLABE a partir de sus primeros 17 dígitos. */
export function clabeCheckDigit(first17: string): number {
  let sum = 0;
  for (let i = 0; i < 17; i++) sum += (Number(first17[i]) * CLABE_WEIGHTS[i % 3]) % 10;
  return (10 - (sum % 10)) % 10;
}

export type ClabeStatus = 'empty' | 'short' | 'long' | 'bad-check' | 'ok';

export function clabeStatus(raw: string): ClabeStatus {
  const d = digitsOnly(raw);
  if (!d) return 'empty';
  if (d.length < 18) return 'short';
  if (d.length > 18) return 'long';
  return clabeCheckDigit(d) === Number(d[17]) ? 'ok' : 'bad-check';
}

export const CLABE_MESSAGES: Record<Exclude<ClabeStatus, 'ok'>, string> = {
  empty: 'Escribe la CLABE (18 dígitos).',
  short: 'Faltan dígitos: la CLABE tiene 18.',
  long: 'Sobran dígitos: la CLABE tiene 18.',
  'bad-check': 'El dígito verificador no coincide: revisa que no haya un error de dedo.',
};

/**
 * Bancos por los 3 primeros dígitos de la CLABE. Es solo una sugerencia para el
 * campo "Banco": el usuario siempre puede escribir otro nombre.
 */
const BANKS: Record<string, string> = {
  '002': 'Banamex',
  '012': 'BBVA México',
  '014': 'Santander',
  '019': 'Banjército',
  '021': 'HSBC',
  '030': 'BanBajío',
  '036': 'Inbursa',
  '042': 'Mifel',
  '044': 'Scotiabank',
  '058': 'Banregio',
  '059': 'Invex',
  '060': 'Bansi',
  '062': 'Afirme',
  '072': 'Banorte',
  '106': 'Bank of America',
  '127': 'Banco Azteca',
  '130': 'Compartamos',
  '136': 'Intercam',
  '137': 'BanCoppel',
  '140': 'Consubanco',
  '147': 'Bankaool',
  '156': 'Sabadell',
  '166': 'Banco del Bienestar',
  '638': 'Nu México',
  '646': 'STP',
  '722': 'Mercado Pago',
  '728': 'Spin by OXXO',
};

/** Nombre del banco según la CLABE, o null si no se reconoce. */
export function bankFromClabe(raw: string): string | null {
  const d = digitsOnly(raw);
  return d.length >= 3 ? (BANKS[d.slice(0, 3)] ?? null) : null;
}

/** CLABE para mostrar en la hoja con la agrupación elegida. */
export function formatClabe(raw: string, grouping: ClabeGrouping): string {
  const d = digitsOnly(raw);
  if (grouping === 'none') return d;
  if (grouping === 'bank') {
    // Banco (3) · plaza (3) · cuenta (11) · verificador (1)
    return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 17), d.slice(17)].filter(Boolean).join(' ');
  }
  return d.replace(/(\d{4})(?=\d)/g, '$1 ');
}

/** Algoritmo de Luhn (tarjetas). */
export function luhnOk(raw: string): boolean {
  const d = digitsOnly(raw);
  if (d.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

/** Tarjeta en grupos de 4 ("4152 3138 0000 0000"). */
export const formatCard = (raw: string): string => digitsOnly(raw).replace(/(\d{4})(?=\d)/g, '$1 ');
