import { useMemo } from 'react';
import { buildQr, QUIET_ZONE } from '../lib/qr';
import { getQrPreset } from '../lib/qrIcons';
import { recolorSvg } from '../lib/svg';
import { LogoView } from './ImageUpload';
import type { Logo, QrCfg } from '../lib/types';

interface QrCodeProps {
  /** Texto que entrega el QR (`qrPayload`: enlace a la página «copiar» o la CLABE). */
  value: string;
  cfg: QrCfg;
  /** Imagen propia para el centro (si `cfg.iconSource` es 'upload'). */
  upload: Logo | null;
}

/** Ícono del centro: prediseñado, imagen propia (opcionalmente recoloreada) o nada. */
function CenterIcon({ cfg, upload }: Omit<QrCodeProps, 'value'>) {
  const markup = useMemo(
    () => (upload?.kind === 'svg' && cfg.recolor ? recolorSvg(upload.markup, cfg.iconColor) : null),
    [upload, cfg.recolor, cfg.iconColor],
  );
  if (cfg.iconSource === 'upload') {
    if (!upload) return null;
    return <LogoView logo={markup && upload.kind === 'svg' ? { ...upload, markup } : upload} alt="Ícono del QR" />;
  }
  const preset = getQrPreset(cfg.preset);
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden>
      {preset.paths.map((d) => (
        <path key={d} d={d} fill={cfg.iconColor} />
      ))}
      {preset.cutouts?.map((d) => <path key={d} d={d} fill="#ffffff" />)}
    </svg>
  );
}

/** QR a tamaño real (cm) con zona blanca y recuadro central opcional. */
export default function QrCode({ value, cfg, upload }: QrCodeProps) {
  const withIcon = cfg.iconSource === 'preset' || (cfg.iconSource === 'upload' && upload !== null);
  const qr = useMemo(() => buildQr(value, withIcon ? cfg.iconPct : 0), [value, withIcon, cfg.iconPct]);
  const n = qr.size + QUIET_ZONE * 2;
  const pct = (m: number) => `${(m / n) * 100}%`;

  return (
    <div style={{ position: 'relative', width: `${cfg.sizeCm}cm`, height: `${cfg.sizeCm}cm`, flex: 'none' }}>
      <svg viewBox={`0 0 ${n} ${n}`} width="100%" height="100%" shapeRendering="crispEdges" style={{ display: 'block' }}>
        <rect width={n} height={n} fill="#ffffff" />
        <path d={qr.path} fill={cfg.color} />
      </svg>
      {qr.hole && (
        <div
          style={{
            position: 'absolute',
            left: pct(qr.hole.x),
            top: pct(qr.hole.x),
            width: pct(qr.hole.w),
            height: pct(qr.hole.w),
            padding: pct(qr.hole.w * 0.08),
            boxSizing: 'border-box',
            background: '#ffffff',
            borderRadius: '18%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CenterIcon cfg={cfg} upload={upload} />
        </div>
      )}
    </div>
  );
}
