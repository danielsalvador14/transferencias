// Enlace del QR a la página «copiar» (c/index.html), publicada en el mismo GitHub Pages.
// Los datos van después del «#»: el navegador nunca envía esa parte al servidor, así que
// la CLABE y el titular no quedan en ningún registro; solo los lee la página en el celular.
import { clabeStatus, digitsOnly } from './banking';
import type { Account, QrContent } from './types';

/** Página publicada de este repositorio; se usa cuando la app corre en local. */
export const PUBLISHED_COPY_URL = 'https://danielsalvador14.github.io/transferencias/c/';

/** Largo máximo del titular dentro del enlace (el QR crece con cada carácter). */
export const COPY_HOLDER_MAX = 60;

/**
 * URL base de la página «copiar». Publicada, la app la toma de su propia dirección
 * (sirve también en un fork); en local usa la publicada, para que el QR de prueba
 * se pueda escanear desde el celular.
 */
export function copyPageUrl(): string {
  if (typeof location === 'undefined') return PUBLISHED_COPY_URL;
  const local = location.protocol !== 'https:' || /^(localhost|127\.|\[::1\])/.test(location.hostname);
  return local ? PUBLISHED_COPY_URL : new URL('c/', location.href).href;
}

const cleanHolder = (s: string): string => s.replace(/\s+/g, ' ').trim().slice(0, COPY_HOLDER_MAX);

/** Enlace con la CLABE (18 dígitos) y, si hay, el titular: `…/c/#c=<clabe>&n=<titular>`. */
export function buildCopyLink(clabe: string, holder: string, base = copyPageUrl()): string {
  const params = new URLSearchParams({ c: digitsOnly(clabe) });
  const n = cleanHolder(holder);
  if (n) params.set('n', n);
  return `${base}#${params.toString()}`;
}

/** Texto que lleva el QR según el contenido elegido. */
export function qrPayload(content: QrContent, account: Pick<Account, 'clabe' | 'holder'>): string {
  const clabe = digitsOnly(account.clabe);
  if (!clabe) return '';
  return content === 'link' ? buildCopyLink(clabe, account.holder) : clabe;
}

export interface CopyData {
  clabe: string;
  holder: string;
  /** La CLABE tiene 18 dígitos y su verificador coincide. */
  valid: boolean;
}

/** Lee el «#» de la página «copiar». Todo llega de fuera: se queda solo lo esperado. */
export function parseCopyHash(hash: string): CopyData | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const clabe = digitsOnly(params.get('c') ?? '').slice(0, 18);
  if (!clabe) return null;
  // Sin caracteres de control; el texto se pinta con textContent, nunca como HTML.
  const holder = cleanHolder((params.get('n') ?? '').replace(/[\u0000-\u001f\u007f]/g, ''));
  return { clabe, holder, valid: clabeStatus(clabe) === 'ok' };
}
