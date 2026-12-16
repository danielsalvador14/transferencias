import { useMemo } from 'react';
import { Section, Slider, ColorField, Segmented, Toggle, FieldLabel, TextField } from './ui';
import ImageUpload from './ImageUpload';
import { DEFAULT_SETTINGS } from '../lib/defaults';
import { QR_PRESETS } from '../lib/qrIcons';
import { MAX_COVERED, QR_ICON_MAX_PCT, buildQr } from '../lib/qr';
import { QR_MIN_CONTRAST, contrast } from '../lib/colors';
import { QR_MIN_CM, type Geometry } from '../lib/dimensions';
import { clabeStatus, digitsOnly } from '../lib/banking';
import type { Logo, QrCfg, QrIconSource } from '../lib/types';

interface QrSectionProps {
  qr: QrCfg;
  clabe: string;
  geo: Geometry;
  upload: Logo | null;
  onQr: (qr: QrCfg) => void;
  onUpload: (logo: Logo | null) => void;
}

const D = DEFAULT_SETTINGS.qr;

const SOURCES: readonly { value: QrIconSource; label: string }[] = [
  { value: 'preset', label: 'Ícono' },
  { value: 'upload', label: 'Imagen propia' },
  { value: 'none', label: 'Ninguno' },
];

export default function QrSection({ qr, clabe, geo, upload, onQr, onUpload }: QrSectionProps) {
  const set = <K extends keyof QrCfg>(k: K, v: QrCfg[K]) => onQr({ ...qr, [k]: v });
  const status = clabeStatus(clabe);
  const digits = digitsOnly(clabe);
  const withIcon = qr.iconSource === 'preset' || (qr.iconSource === 'upload' && upload !== null);
  const covered = useMemo(() => (digits && withIcon ? buildQr(digits, qr.iconPct).covered : 0), [digits, withIcon, qr.iconPct]);
  const lowContrast = contrast(qr.color, '#ffffff') < QR_MIN_CONTRAST;

  return (
    <Section>
      <p className="text-[11px] leading-relaxed text-slate-400">
        El QR contiene solo los 18 dígitos de la CLABE. Al escanearlo con la cámara, el celular muestra el número con la opción <b>Copiar</b>.
        No necesita internet.
      </p>
      {status !== 'ok' && (
        <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-[11px] text-red-200">
          {status === 'empty' ? 'Sin CLABE no se dibuja el QR.' : 'La CLABE no es válida: el QR copiaría un número equivocado. Revísala en «Datos bancarios».'}
        </div>
      )}

      <Toggle label="Mostrar QR" checked={qr.show} def={D.show} onChange={(v) => set('show', v)} />
      <Slider
        label="Tamaño del QR"
        min={3}
        max={Math.max(D.sizeCm, Math.min(15, +geo.qrMaxCm.toFixed(1)))}
        step={0.1}
        value={qr.sizeCm}
        def={D.sizeCm}
        onChange={(v) => set('sizeCm', v)}
        display={`${qr.sizeCm.toFixed(1)} cm`}
      />
      {qr.sizeCm < QR_MIN_CM && <p className="text-[10.5px] text-amber-300">Menos de {QR_MIN_CM} cm puede costar trabajo leerlo desde lejos.</p>}
      <ColorField label="Color del QR" value={qr.color} def={D.color} onChange={(v) => set('color', v)} />
      {lowContrast && <p className="text-[10.5px] text-amber-300">Color muy claro: usa uno oscuro para que todos los celulares lo lean.</p>}

      <div className="space-y-3 border-t border-slate-800 pt-3">
        <div>
          <FieldLabel value={qr.iconSource} def={D.iconSource} onReset={(v) => set('iconSource', v)}>
            Centro del QR
          </FieldLabel>
          <Segmented options={SOURCES} value={qr.iconSource} onChange={(v) => set('iconSource', v)} />
        </div>

        {qr.iconSource === 'preset' && (
          <div data-setting-label="Íconos prediseñados">
            <div className="mb-1 text-[11px] text-slate-400">Íconos prediseñados</div>
            <div className="grid grid-cols-5 gap-1.5">
              {QR_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  title={p.label}
                  onClick={() => set('preset', p.id)}
                  className={`flex aspect-square items-center justify-center rounded-md border bg-white p-1.5 ${qr.preset === p.id ? 'border-amber-500 ring-2 ring-amber-500/50' : 'border-slate-700 hover:border-slate-500'}`}
                >
                  <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden>
                    {p.paths.map((d) => (
                      <path key={d} d={d} fill={qr.iconColor} />
                    ))}
                    {p.cutouts?.map((d) => <path key={d} d={d} fill="#ffffff" />)}
                  </svg>
                </button>
              ))}
            </div>
          </div>
        )}

        {qr.iconSource === 'upload' && (
          <>
            <ImageUpload label="Imagen propia (.svg o .png)" value={upload} onChange={onUpload} />
            {upload?.kind === 'svg' && <Toggle label="Recolorear SVG" checked={qr.recolor} def={D.recolor} onChange={(v) => set('recolor', v)} />}
            <p className="text-[10px] text-slate-500">Un SVG simple de una o dos formas se ve mejor que una foto a este tamaño.</p>
          </>
        )}

        {(qr.iconSource === 'preset' || (qr.iconSource === 'upload' && upload?.kind === 'svg' && qr.recolor)) && (
          <ColorField label="Color del ícono" value={qr.iconColor} def={D.iconColor} onChange={(v) => set('iconColor', v)} />
        )}

        {qr.iconSource !== 'none' && (
          <>
            <Slider label="Tamaño del centro" min={12} max={QR_ICON_MAX_PCT} value={qr.iconPct} def={D.iconPct} onChange={(v) => set('iconPct', v)} display={`${qr.iconPct}% del ancho`} />
            {covered > MAX_COVERED && (
              <p className="text-[10.5px] text-amber-300">
                El centro tapa el {Math.round(covered * 100)}% del código: algunos celulares podrían no leerlo. Bájalo o pruébalo antes de imprimir.
              </p>
            )}
          </>
        )}
      </div>

      <TextField label="Texto bajo el QR" value={qr.caption} def={D.caption} onChange={(v) => set('caption', v)} maxLength={80} />
      <p className="text-[10px] text-slate-500">Antes de imprimir el tiraje, escanea la hoja impresa con 2 o 3 celulares distintos.</p>
    </Section>
  );
}
