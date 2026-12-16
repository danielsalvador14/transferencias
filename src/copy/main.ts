// Página «copiar» (c/index.html): la abre el QR de la hoja. Lee la CLABE y el titular
// del «#» del enlace y ofrece copiarlos. No pide nada a ningún servidor.
import { bankFromClabe, formatClabe } from '../lib/banking';
import { parseCopyHash, type CopyData } from '../lib/copyLink';
import './copy.css';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Falta el elemento #${id}`);
  return el as T;
}

/** Copia al portapapeles; con un respaldo para navegadores sin `navigator.clipboard`. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

function render(data: CopyData | null) {
  byId('empty').hidden = data !== null;
  byId('data').hidden = data === null;
  if (!data) return;

  // Siempre textContent: los datos llegan del enlace y no se interpretan como HTML.
  byId('clabe').textContent = formatClabe(data.clabe, 'bank');
  const bank = bankFromClabe(data.clabe);
  byId('bank').textContent = bank ? `· ${bank}` : '';
  byId('invalid').hidden = data.valid;
  byId('holder-field').hidden = !data.holder;
  byId('holder').textContent = data.holder;

  // Lo que se copia: la CLABE de 18 dígitos juntos (sin espacios) y el nombre tal cual.
  const values: Record<string, string> = { clabe: data.clabe, holder: data.holder };
  for (const btn of document.querySelectorAll<HTMLButtonElement>('button[data-copy]')) {
    const label = btn.textContent ?? '';
    btn.onclick = async () => {
      const ok = await copyText(values[btn.dataset.copy ?? ''] ?? '');
      btn.textContent = ok ? '¡Copiado!' : 'No se pudo copiar';
      btn.classList.toggle('done', ok);
      setTimeout(() => {
        btn.textContent = label;
        btn.classList.remove('done');
      }, 1800);
    };
  }
}

const show = () => render(parseCopyHash(location.hash));
show();
window.addEventListener('hashchange', show);
