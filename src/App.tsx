import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, ZoomIn, ZoomOut, Eye, EyeOff } from 'lucide-react';
import Sheet from './components/Sheet';
import ControlPanel from './components/ControlPanel';
import PanelResizer from './components/PanelResizer';
import type { ConfigActions } from './components/ConfigSection';
import { DEFAULT_SETTINGS } from './lib/defaults';
import { buildConfig, downloadJson, normalizeSettings, parseConfig, sanitizeLogo } from './lib/config';
import { CM_TO_PX, getGeometry } from './lib/dimensions';
import { exportSheetPng } from './lib/exportPng';
import type { ImageKey, Images, Logo, Settings } from './lib/types';

const STORAGE_KEY = 'transferencias:v1';
const IMAGE_KEYS: Record<ImageKey, string> = { logo: 'transferencias:logo', qrIcon: 'transferencias:qrIcon' };
const PANEL_KEY = 'transferencias:panelWidth';
/** Ancho mínimo del panel izquierdo (px); el máximo es la mitad de la ventana. */
const PANEL_MIN = 380;

/** Lee y parsea JSON de localStorage; null si no existe, no es JSON o no hay almacenamiento. */
function readStorage(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* almacenamiento no disponible o cuota excedida */
  }
}

function loadImage(key: ImageKey): Logo | null {
  try {
    return sanitizeLogo(readStorage(IMAGE_KEYS[key]));
  } catch {
    return null;
  }
}

function loadPanelWidth(): number {
  const v = readStorage(PANEL_KEY);
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(PANEL_MIN, Math.round(v)) : PANEL_MIN;
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(() => normalizeSettings(readStorage(STORAGE_KEY)));
  const [images, setImages] = useState<Images>(() => ({ logo: loadImage('logo'), qrIcon: loadImage('qrIcon') }));
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState('');
  const [overflow, setOverflow] = useState(false);
  const [zoom, setZoom] = useState<number | null>(null); // null = ajustar a la ventana
  const [viewport, setViewport] = useState({ width: 800, height: 900 });
  const [showGuides, setShowGuides] = useState(true);
  const [panelWidth, setPanelWidth] = useState(loadPanelWidth);
  const [windowW, setWindowW] = useState(() => window.innerWidth);
  // Fecha del ejemplo de concepto: la del día en que se abre la app
  const [today] = useState(() => new Date());

  const sheetRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => writeStorage(STORAGE_KEY, settings), [settings]);
  useEffect(() => writeStorage(IMAGE_KEYS.logo, images.logo), [images.logo]);
  useEffect(() => writeStorage(IMAGE_KEYS.qrIcon, images.qrIcon), [images.qrIcon]);
  useEffect(() => writeStorage(PANEL_KEY, panelWidth), [panelWidth]);

  useEffect(() => {
    const onResize = () => setWindowW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Si la ventana se achica, el panel se limita a la mitad sin perder el ancho elegido
  const panelMax = Math.max(PANEL_MIN, Math.floor(windowW / 2));
  const panelW = Math.min(panelWidth, panelMax);

  // Escala de vista previa para que la hoja completa quepa en el panel derecho
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setViewport({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const geo = useMemo(() => getGeometry(settings.page, settings.exportDpi), [settings.page, settings.exportDpi]);
  const fitScale = Math.max(0.1, Math.min((viewport.width - 64) / geo.sheetPx.w, (viewport.height - 64) / geo.sheetPx.h));
  const scale = zoom ?? fitScale;

  // ---- Configuración (.json) ----
  const config: ConfigActions = {
    onDownload: () => {
      const stamp = new Date().toISOString().slice(0, 10);
      downloadJson(buildConfig(settings, images), `transferencia-config-${stamp}.json`);
    },
    onLoad: async (file) => {
      const cfg = parseConfig(await file.text());
      setSettings(cfg.settings);
      if (Object.keys(cfg.images).length) setImages((im) => ({ ...im, ...cfg.images }));
      const parts = [];
      if (cfg.images.logo) parts.push('con logo');
      if (cfg.images.qrIcon) parts.push('con imagen del QR');
      return parts.join(', ');
    },
    onResetAll: () => setSettings(DEFAULT_SETTINGS),
  };

  const onExport = async () => {
    if (!sheetRef.current) return;
    setExporting(true);
    setExportMsg('');
    // Espera un frame para que la interfaz muestre el estado "generando" antes de capturar
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    try {
      const { width, height } = await exportSheetPng(sheetRef.current, {
        exportPx: geo.exportPx,
        dpi: geo.exportDpi,
        filename: `transferencia-${settings.page.preset === 'custom' ? `${Math.round(settings.page.w * 10)}x${Math.round(settings.page.h * 10)}mm` : settings.page.preset}-${geo.exportDpi}dpi.png`,
        backgroundColor: settings.colors.pageBg,
      });
      setExportMsg(`✔ Exportado: ${width} × ${height} px a ${geo.exportDpi} DPI`);
    } catch (err) {
      console.error(err);
      setExportMsg('✖ Error al exportar. Revisa la consola (imágenes muy grandes pueden fallar).');
    } finally {
      setExporting(false);
    }
  };

  const marginPx = settings.page.margin * CM_TO_PX;

  return (
    <div className="flex h-full overflow-hidden">
      <ControlPanel
        width={panelW}
        settings={settings}
        images={images}
        geo={geo}
        today={today}
        overflow={overflow}
        exporting={exporting}
        exportMsg={exportMsg}
        onImage={<K extends ImageKey>(key: K, v: Images[K]) => setImages((im) => ({ ...im, [key]: v }))}
        onSettings={setSettings}
        onPage={(page) => setSettings((s) => ({ ...s, page }))}
        onExport={onExport}
        config={config}
      />
      <PanelResizer width={panelW} min={PANEL_MIN} max={panelMax} onWidth={setPanelWidth} />

      <main className="relative flex min-w-0 flex-1 flex-col bg-[#2a2f3a]">
        {/* Barra de vista */}
        <div className="flex items-center gap-2 border-b border-black/30 bg-slate-900/80 px-4 py-2 text-xs text-slate-300">
          <span className="font-medium">Vista previa</span>
          <span className="text-slate-500">· {Math.round(scale * 100)}%</span>
          <div className="ml-auto flex items-center gap-1">
            <button type="button" title="Mostrar/ocultar guías de margen" onClick={() => setShowGuides((g) => !g)} className="rounded p-1.5 hover:bg-slate-700">
              {showGuides ? <Eye size={15} /> : <EyeOff size={15} />}
            </button>
            <button type="button" title="Alejar" onClick={() => setZoom(Math.max(0.2, +(scale - 0.1).toFixed(2)))} className="rounded p-1.5 hover:bg-slate-700">
              <ZoomOut size={15} />
            </button>
            <button type="button" title="Acercar" onClick={() => setZoom(Math.min(2.5, +(scale + 0.1).toFixed(2)))} className="rounded p-1.5 hover:bg-slate-700">
              <ZoomIn size={15} />
            </button>
            <button type="button" title="Ajustar a pantalla" onClick={() => setZoom(null)} className="rounded p-1.5 hover:bg-slate-700">
              <Maximize2 size={15} />
            </button>
            <button type="button" onClick={() => setZoom(1)} className="rounded px-2 py-1 hover:bg-slate-700">
              100%
            </button>
          </div>
        </div>

        <div ref={viewportRef} className="flex-1 overflow-auto">
          <div className="flex min-h-full min-w-full items-start justify-center p-8" style={{ width: 'max-content' }}>
            <div
              className="relative shadow-[0_10px_40px_rgba(0,0,0,0.5)]"
              style={{ width: geo.sheetPx.w * scale, height: geo.sheetPx.h * scale, flex: 'none' }}
            >
              <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: geo.sheetPx.w, height: geo.sheetPx.h }}>
                <Sheet ref={sheetRef} settings={settings} images={images} today={today} onOverflow={setOverflow} />
              </div>
              {showGuides && (
                <div
                  className="pointer-events-none absolute border border-dashed border-cyan-400/80"
                  style={{ inset: marginPx * scale }}
                  title={`Área útil ${geo.usable.w.toFixed(2)} × ${geo.usable.h.toFixed(2)} cm`}
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
