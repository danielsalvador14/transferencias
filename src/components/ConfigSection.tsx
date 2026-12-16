import { useRef, useState, type ChangeEvent } from 'react';
import { FileDown, FileUp, RotateCcw, ShieldAlert } from 'lucide-react';
import { Section } from './ui';

/** Acciones de configuración (.json) que provee App. */
export interface ConfigActions {
  onDownload: () => void;
  /** Aplica el archivo y devuelve un resumen ("con logo"); lanza Error con mensaje para el usuario. */
  onLoad: (file: File) => Promise<string>;
  onResetAll: () => void;
}

export default function ConfigSection({ onDownload, onLoad, onResetAll }: ConfigActions) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const info = await onLoad(file);
      setMsg({ ok: true, text: `✔ Configuración cargada: ${file.name}${info ? ` · ${info}` : ''}` });
    } catch (err) {
      setMsg({ ok: false, text: `✖ ${err instanceof Error ? err.message : String(err)}` });
    }
  };

  const btn = 'flex flex-1 items-center justify-center gap-1.5 rounded-md bg-slate-800 px-2 py-2 text-[11px] font-medium text-slate-100 hover:bg-slate-700';

  return (
    <Section>
      <p className="text-[11px] leading-relaxed text-slate-400">
        Guarda todos los valores (datos bancarios, concepto, QR, textos, colores y logos) en un archivo <b>.json</b> para reutilizarlos
        después o en otra computadora.
      </p>
      <div className="flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] leading-snug text-amber-200">
        <ShieldAlert size={14} className="mt-px flex-none" />
        El archivo lleva tus datos bancarios: guárdalo en un lugar privado y no lo subas al repositorio.
      </div>
      <div className="flex gap-2" data-setting-label="Archivo de configuración">
        <button
          type="button"
          className={btn}
          onClick={() => {
            onDownload();
            setMsg({ ok: true, text: '✔ Configuración descargada' });
          }}
        >
          <FileDown size={14} /> Descargar configuración
        </button>
        <button type="button" className={btn} onClick={() => fileRef.current?.click()}>
          <FileUp size={14} /> Cargar configuración
        </button>
        <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={handleFile} />
      </div>
      {msg && <div className={`text-[11px] ${msg.ok ? 'text-emerald-300' : 'text-red-300'}`}>{msg.text}</div>}

      <div className="border-t border-slate-800 pt-3">
        {confirmReset ? (
          <div className="flex items-center gap-2">
            <span className="flex-1 text-[11px] text-amber-200">¿Volver todo a los valores de ejemplo? Se pierden tus datos bancarios.</span>
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
                setMsg({ ok: true, text: '✔ Todos los valores volvieron a su estado inicial' });
              }}
              className="rounded-md bg-red-700 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-red-600"
            >
              Sí, restablecer
            </button>
            <button type="button" onClick={() => setConfirmReset(false)} className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-slate-700">
              Cancelar
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmReset(true)} className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-red-300">
            <RotateCcw size={12} /> Restablecer TODO a los valores iniciales
          </button>
        )}
        <p className="mt-1 text-[10px] text-slate-600">El logo y la imagen del QR no se borran.</p>
      </div>
    </Section>
  );
}
