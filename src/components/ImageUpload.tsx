import { useRef, useState, type ChangeEvent } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { sanitizeSvg } from '../lib/svg';
import type { Logo } from '../lib/types';

/** Tamaño máximo aceptado: las imágenes se guardan en localStorage. */
const MAX_BYTES = 1.5 * 1024 * 1024;

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => (typeof r.result === 'string' ? resolve(r.result) : reject(new Error('No se pudo leer la imagen')));
    r.onerror = () => reject(new Error('No se pudo leer la imagen'));
    r.readAsDataURL(file);
  });
}

/** Convierte un archivo subido en un Logo saneado (SVG limpio o PNG/JPG como data URL). */
export async function fileToLogo(file: File): Promise<Logo> {
  if (file.size > MAX_BYTES) throw new Error('La imagen pesa más de 1.5 MB; usa una más ligera.');
  if (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
    return { kind: 'svg', markup: sanitizeSvg(await file.text()), name: file.name };
  }
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) throw new Error('Formato no admitido: usa .svg, .png, .jpg o .webp.');
  return { kind: 'img', src: await readAsDataUrl(file), name: file.name };
}

/** Muestra una imagen subida (SVG en línea o <img>), ocupando todo su contenedor. */
export function LogoView({ logo, alt }: { logo: Logo; alt: string }) {
  return logo.kind === 'svg' ? (
    <div role="img" aria-label={alt} style={{ width: '100%', height: '100%' }} dangerouslySetInnerHTML={{ __html: logo.markup }} />
  ) : (
    <img src={logo.src} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
  );
}

interface ImageUploadProps {
  label: string;
  value: Logo | null;
  onChange: (logo: Logo | null) => void;
}

export default function ImageUpload({ label, value, onChange }: ImageUploadProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      onChange(await fileToLogo(file));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div data-setting-label={label}>
      <div className="mb-1 text-[11px] text-slate-400">{label}</div>
      <div className="flex items-center gap-2">
        <div className="flex h-12 w-12 flex-none items-center justify-center overflow-hidden rounded-md border border-slate-700 bg-white p-1">
          {value ? <LogoView logo={value} alt={value.name} /> : <span className="text-[9px] text-slate-400">Sin imagen</span>}
        </div>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-slate-800 px-2 py-2 text-[11px] font-medium text-slate-100 hover:bg-slate-700"
        >
          <Upload size={13} /> {value ? 'Cambiar' : 'Subir'}
        </button>
        {value && (
          <button type="button" title="Quitar imagen" onClick={() => onChange(null)} className="rounded-md bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-red-300">
            <Trash2 size={13} />
          </button>
        )}
        <input ref={fileRef} type="file" accept=".svg,.png,.jpg,.jpeg,.webp,image/svg+xml,image/png,image/jpeg,image/webp" className="hidden" onChange={onFile} />
      </div>
      {value && <div className="mt-1 truncate text-[10px] text-slate-500">{value.name}</div>}
      {error && <div className="mt-1 text-[10.5px] text-red-300">{error}</div>}
    </div>
  );
}
