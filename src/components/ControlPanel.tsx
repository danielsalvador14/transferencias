import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowDown, ArrowUp, Banknote, Download, Info, Loader2, Plus, Trash2, TriangleAlert } from 'lucide-react';
import AccountSection from './AccountSection';
import QrSection from './QrSection';
import ConfigSection, { type ConfigActions } from './ConfigSection';
import ImageUpload from './ImageUpload';
import PageSection from './PageSection';
import { SearchBox, SearchResults, SectionBar, SectionGallery } from './PanelNav';
import { Section, Slider, ColorField, Segmented, Toggle, FieldLabel, TextField } from './ui';
import { DEFAULT_SETTINGS as D } from '../lib/defaults';
import { MAX_STEPS } from '../lib/config';
import { THEMES } from '../lib/colors';
import { FONTS } from '../lib/fonts';
import { CONCEPT_MAX, conceptExample, speiText } from '../lib/concept';
import { clabeStatus, formatClabe } from '../lib/banking';
import { EXPORT_DPI_OPTIONS, MAX_EXPORT_SIDE, PAGE_PRESETS, exceedsCanvasLimit, type Geometry } from '../lib/dimensions';
import { searchPanel, type PanelSectionId, type QuickAction, type SearchResult } from '../lib/panelIndex';
import type { Concept, HeaderCfg, ImageKey, Images, Page, Settings, SheetColors, StepsCfg } from '../lib/types';

interface ControlPanelProps {
  /** Ancho del panel en px (lo controla App con el divisor arrastrable). */
  width: number;
  settings: Settings;
  images: Images;
  geo: Geometry;
  today: Date;
  overflow: boolean;
  exporting: boolean;
  exportMsg: string;
  onImage: <K extends ImageKey>(key: K, value: Images[K]) => void;
  onSettings: (settings: Settings) => void;
  onPage: (page: Page) => void;
  onExport: () => void;
  config: ConfigActions;
}

/** Solicitud de saltar a un ajuste concreto (`n` distingue dos saltos seguidos al mismo ajuste). */
interface FocusRequest {
  label: string;
  hint?: string;
  n: number;
}

const selectCls =
  'w-full min-w-0 rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none';

const COLOR_LABELS: Record<keyof SheetColors, string> = {
  pageBg: 'Fondo de la hoja',
  accent: 'Color principal',
  text: 'Texto',
  muted: 'Texto secundario',
  cardBg: 'Fondo de tarjetas',
};

export default function ControlPanel({
  width,
  settings,
  images,
  geo,
  today,
  overflow,
  exporting,
  exportMsg,
  onImage,
  onSettings,
  onPage,
  onExport,
  config,
}: ControlPanelProps) {
  const { exportPx, exportDpi } = geo;
  const tooBig = exceedsCanvasLimit(exportPx);

  // ---- Navegación ----
  const [active, setActive] = useState<PanelSectionId | null>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [focus, setFocus] = useState<FocusRequest | null>(null);
  const [notice, setNotice] = useState('');
  const contentRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const openSection = (id: PanelSectionId | null) => {
    setActive(id);
    setNotice('');
  };
  const goTo = (section: PanelSectionId, label: string, hint?: string) => {
    openSection(section);
    setFocus({ label, hint, n: Date.now() });
  };

  // Al cambiar de vista, el contenido empieza arriba (el salto a un ajuste se encarga de su propio scroll)
  useLayoutEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [active, query]);

  // Salto a un ajuste: scroll hasta el control y destello de resaltado
  useEffect(() => {
    const root = contentRef.current;
    if (!focus || !root) return;
    const el = Array.from(root.querySelectorAll<HTMLElement>('[data-setting-label]')).find((e) => e.dataset.settingLabel === focus.label);
    if (!el) {
      setNotice(`“${focus.label}” no está visible ahora${focus.hint ? ` (${focus.hint})` : ''}.`);
      return;
    }
    const target = el.dataset.settingScope === 'parent' && el.parentElement ? el.parentElement : el;
    target.scrollIntoView({ block: 'center', behavior: 'smooth' });
    target.classList.remove('setting-flash');
    void target.offsetWidth; // reinicia la animación si ya estaba resaltado
    target.classList.add('setting-flash');
    const t = setTimeout(() => target.classList.remove('setting-flash'), 1800);
    return () => {
      clearTimeout(t);
      target.classList.remove('setting-flash');
    };
  }, [focus]);

  // Atajos globales: Ctrl/Cmd+K o "/" enfocan el buscador
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName));
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ---- Ajustes ----
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onSettings({ ...settings, [k]: v });
  const setConcept = <K extends keyof Concept>(k: K, v: Concept[K]) => set('concept', { ...settings.concept, [k]: v });
  const setHeader = <K extends keyof HeaderCfg>(k: K, v: HeaderCfg[K]) => set('header', { ...settings.header, [k]: v });
  const setSteps = (steps: Partial<StepsCfg>) => set('steps', { ...settings.steps, ...steps });
  const setColor = (k: keyof SheetColors) => (v: string) => onSettings({ ...settings, colors: { ...settings.colors, [k]: v }, themeName: 'Personalizado' });
  const applyTheme = (name: string) => {
    const theme = THEMES.find((t) => t.name === name);
    if (theme) onSettings({ ...settings, colors: theme.colors, themeName: theme.name });
  };

  const moveStep = (i: number, d: -1 | 1) => {
    const items = [...settings.steps.items];
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    [items[i], items[j]] = [items[j], items[i]];
    setSteps({ items });
  };

  // ---- Acciones rápidas (buscables) ----
  const actions: QuickAction[] = [
    { id: 'export', label: `Descargar PNG alta resolución (${exportDpi} DPI)`, keywords: 'exportar imprimir guardar imagen png', run: onExport },
    ...EXPORT_DPI_OPTIONS.map((dpi) => ({
      id: `dpi-${dpi}`,
      label: `Calidad de exportación: ${dpi} DPI`,
      keywords: 'resolucion calidad exportar dpi',
      run: () => set('exportDpi', dpi),
    })),
    ...PAGE_PRESETS.filter((p) => p.w !== null && p.h !== null).map((p) => ({
      id: `page-${p.id}`,
      label: `Hoja tamaño ${p.label}`,
      keywords: 'papel pagina tamaño',
      section: 'page' as const,
      run: () => onPage({ ...settings.page, preset: p.id, w: p.w ?? settings.page.w, h: p.h ?? settings.page.h }),
    })),
    ...THEMES.map((t) => ({ id: `theme-${t.name}`, label: `Tema: ${t.name}`, keywords: 'paleta colores aplicar', section: 'style' as const, run: () => applyTheme(t.name) })),
    { id: 'qr-toggle', label: settings.qr.show ? 'Ocultar el QR' : 'Mostrar el QR', keywords: 'codigo qr', section: 'qr', run: () => set('qr', { ...settings.qr, show: !settings.qr.show }) },
    { id: 'config-download', label: 'Descargar configuración (.json)', keywords: 'guardar respaldo exportar json', section: 'config', run: config.onDownload },
    { id: 'config-load', label: 'Cargar configuración (.json)', keywords: 'abrir importar json', section: 'config', run: () => goTo('config', 'Archivo de configuración') },
  ];

  const results = searchPanel(query, actions);
  const searching = query.trim().length > 0;

  const onQuery = (q: string) => {
    setQuery(q);
    setSelected(0);
  };

  const pick = (r: SearchResult) => {
    setQuery('');
    searchRef.current?.blur();
    if (r.kind === 'section') return openSection(r.section.id);
    if (r.kind === 'setting') return goTo(r.entry.section, r.entry.label, r.entry.hint);
    r.action.run();
    if (r.action.section) setActive(r.action.section);
  };

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!results.length) return;
      const d = e.key === 'ArrowDown' ? 1 : -1;
      setSelected((i) => (i + d + results.length) % results.length);
    } else if (e.key === 'Enter' && results[selected]) {
      e.preventDefault();
      pick(results[selected]);
    } else if (e.key === 'Escape') {
      if (query) onQuery('');
      else e.currentTarget.blur();
    }
  };

  // ---- Resúmenes de la galería ----
  const { account, concept, qr, header, steps, page } = settings;
  const clabeOk = clabeStatus(account.clabe) === 'ok';
  const example = conceptExample(concept, today);
  const preset = PAGE_PRESETS.find((x) => x.id === page.preset)?.label;
  const pageMm = `${+(page.w * 10).toFixed(1)} × ${+(page.h * 10).toFixed(1)} mm`;
  const summaries: Partial<Record<PanelSectionId, string>> = {
    account: clabeOk ? `${account.bank || 'Banco'} · ${formatClabe(account.clabe, 'bank')}` : 'Revisa la CLABE',
    concept: example,
    qr: qr.show ? `${qr.content === 'link' ? 'Enlace' : 'Solo CLABE'} · ${qr.sizeCm.toFixed(1)} cm · ${qr.iconSource === 'none' ? 'sin ícono' : 'con ícono'}` : 'Oculto',
    header: header.businessName || header.title,
    steps: steps.show ? `${steps.items.filter((s) => s.trim()).length} pasos` : 'Ocultas',
    style: `${settings.themeName} · ${settings.titleFont}`,
    page: `${preset} · ${pageMm}`,
  };

  const renderSection = (id: PanelSectionId) => {
    switch (id) {
      case 'account':
        return <AccountSection account={account} onAccount={(a) => set('account', a)} />;

      case 'concept':
        return (
          <Section>
            <p className="text-[11px] leading-relaxed text-slate-400">
              El concepto sirve para identificar la compra por su <b>fecha</b>. La hoja muestra un ejemplo con la fecha de hoy y un nombre.
            </p>
            <div className="rounded-md bg-slate-900 px-3 py-2">
              <div className="text-[10px] uppercase tracking-wider text-slate-500">Ejemplo en la hoja</div>
              <div className="font-mono text-base font-semibold text-amber-300">{example}</div>
              <div className={`text-[10.5px] ${example.length > CONCEPT_MAX ? 'text-red-300' : 'text-slate-500'}`}>
                {example.length}/{CONCEPT_MAX} caracteres permitidos por SPEI
              </div>
            </div>
            <div>
              <FieldLabel value={concept.order} def={D.concept.order} onReset={(v) => setConcept('order', v)}>
                Orden del concepto
              </FieldLabel>
              <Segmented
                options={[
                  { value: 'date-name', label: 'Fecha + nombre' },
                  { value: 'name-date', label: 'Nombre + fecha' },
                ]}
                value={concept.order}
                onChange={(v) => setConcept('order', v)}
              />
            </div>
            <div>
              <FieldLabel value={concept.dateStyle} def={D.concept.dateStyle} onReset={(v) => setConcept('dateStyle', v)}>
                Formato de fecha
              </FieldLabel>
              <Segmented
                options={[
                  { value: 'day-month', label: '15 DIC' },
                  { value: 'day-month-year', label: '15 DIC 26' },
                ]}
                value={concept.dateStyle}
                onChange={(v) => setConcept('dateStyle', v)}
              />
            </div>
            <TextField
              label="Nombre de ejemplo"
              value={concept.exampleName}
              def={D.concept.exampleName}
              onChange={(v) => setConcept('exampleName', v)}
              maxLength={20}
              note={speiText(concept.exampleName) !== concept.exampleName.trim() ? `Se mostrará como «${speiText(concept.exampleName) || 'JUAN'}»: mayúsculas, sin acentos ni signos.` : undefined}
            />
            <TextField
              label="Texto fijo al inicio"
              value={concept.prefix}
              def={D.concept.prefix}
              onChange={(v) => setConcept('prefix', v)}
              maxLength={20}
              placeholder="Opcional (ej. TINES)"
            />
            <TextField
              label="Instrucción del concepto"
              value={concept.instruction}
              def={D.concept.instruction}
              onChange={(v) => setConcept('instruction', v)}
              maxLength={120}
              multiline
            />
            <TextField label="Nota del concepto" value={concept.note} def={D.concept.note} onChange={(v) => setConcept('note', v)} maxLength={60} />
            <p className="text-[10px] text-slate-500">Muchos bancos rechazan acentos y ñ en el concepto; el ejemplo de la hoja ya va sin ellos.</p>
          </Section>
        );

      case 'qr':
        return (
          <QrSection qr={qr} account={account} geo={geo} upload={images.qrIcon} onQr={(q) => set('qr', q)} onUpload={(logo) => onImage('qrIcon', logo)} />
        );

      case 'header':
        return (
          <Section>
            <TextField label="Nombre del negocio" value={header.businessName} def={D.header.businessName} onChange={(v) => setHeader('businessName', v)} maxLength={60} />
            <TextField label="Título" value={header.title} def={D.header.title} onChange={(v) => setHeader('title', v)} maxLength={60} />
            <div className="space-y-3 border-t border-slate-800 pt-3">
              <Toggle label="Mostrar logo" checked={header.showLogo} def={D.header.showLogo} onChange={(v) => setHeader('showLogo', v)} />
              {header.showLogo && (
                <>
                  <ImageUpload label="Logo (.svg o .png)" value={images.logo} onChange={(logo) => onImage('logo', logo)} />
                  <Slider
                    label="Altura del logo"
                    min={1}
                    max={5}
                    step={0.1}
                    value={header.logoHeightCm}
                    def={D.header.logoHeightCm}
                    onChange={(v) => setHeader('logoHeightCm', v)}
                    display={`${header.logoHeightCm.toFixed(1)} cm`}
                  />
                </>
              )}
            </div>
          </Section>
        );

      case 'steps':
        return (
          <Section>
            <Toggle label="Mostrar instrucciones" checked={steps.show} def={D.steps.show} onChange={(v) => setSteps({ show: v })} />
            <TextField label="Título de las instrucciones" value={steps.title} def={D.steps.title} onChange={(v) => setSteps({ title: v })} maxLength={60} />
            <div data-setting-label="Pasos" className="space-y-2">
              <div className="text-[11px] text-slate-400">Pasos</div>
              {steps.items.map((item, i) => (
                <div key={i} className="flex items-start gap-1.5">
                  <span className="mt-1.5 w-4 flex-none text-right font-mono text-[11px] text-slate-500">{i + 1}</span>
                  <textarea
                    value={item}
                    rows={2}
                    maxLength={200}
                    onChange={(e) => setSteps({ items: steps.items.map((x, j) => (j === i ? e.target.value : x)) })}
                    className="min-w-0 flex-1 resize-y rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                  <div className="flex flex-none flex-col">
                    <button type="button" title="Subir" disabled={i === 0} onClick={() => moveStep(i, -1)} className="rounded p-0.5 text-slate-500 hover:text-slate-200 disabled:opacity-30">
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      title="Bajar"
                      disabled={i === steps.items.length - 1}
                      onClick={() => moveStep(i, 1)}
                      className="rounded p-0.5 text-slate-500 hover:text-slate-200 disabled:opacity-30"
                    >
                      <ArrowDown size={12} />
                    </button>
                    <button type="button" title="Quitar" onClick={() => setSteps({ items: steps.items.filter((_, j) => j !== i) })} className="rounded p-0.5 text-slate-500 hover:text-red-300">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
              {steps.items.length < MAX_STEPS && (
                <button
                  type="button"
                  onClick={() => setSteps({ items: [...steps.items, ''] })}
                  className="flex items-center gap-1 rounded-md bg-slate-800 px-2 py-1.5 text-[11px] text-slate-200 hover:bg-slate-700"
                >
                  <Plus size={12} /> Agregar paso
                </button>
              )}
              <button type="button" onClick={() => setSteps({ items: [...D.steps.items] })} className="ml-2 text-[11px] text-slate-500 hover:text-amber-300">
                Restaurar pasos de ejemplo
              </button>
            </div>
            <TextField label="Mensaje final" value={settings.footer} def={D.footer} onChange={(v) => set('footer', v)} maxLength={120} />
          </Section>
        );

      case 'style':
        return (
          <Section>
            <div data-setting-label="Temas">
              <div className="mb-1 text-[11px] text-slate-400">Temas</div>
              <div className="grid grid-cols-2 gap-1.5">
                {THEMES.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => applyTheme(t.name)}
                    className={`flex items-center gap-2 rounded-md border px-2 py-1.5 text-left text-[11px] text-slate-200 ${settings.themeName === t.name ? 'border-amber-500 bg-slate-800' : 'border-slate-800 bg-slate-900 hover:border-slate-600'}`}
                  >
                    <span className="flex flex-none overflow-hidden rounded-sm ring-1 ring-white/10">
                      <span className="h-4 w-3" style={{ background: t.colors.accent }} />
                      <span className="h-4 w-3" style={{ background: t.colors.cardBg }} />
                      <span className="h-4 w-3" style={{ background: t.colors.text }} />
                    </span>
                    <span className="truncate">{t.name}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {(Object.keys(COLOR_LABELS) as (keyof SheetColors)[]).map((k) => (
                <ColorField key={k} label={COLOR_LABELS[k]} value={settings.colors[k]} def={D.colors[k]} onChange={setColor(k)} />
              ))}
            </div>
            <p className="text-[10px] text-slate-500">Los textos se oscurecen solos si el color elegido no se leería bien sobre su fondo.</p>
            <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-3">
              {(
                [
                  ['titleFont', 'Fuente de títulos'],
                  ['bodyFont', 'Fuente del texto'],
                ] as const
              ).map(([k, label]) => (
                <div key={k}>
                  <FieldLabel value={settings[k]} def={D[k]} onReset={(v) => set(k, v)}>
                    {label}
                  </FieldLabel>
                  <select value={settings[k]} onChange={(e) => set(k, e.target.value)} className={selectCls} style={{ fontFamily: FONTS.find((f) => f.name === settings[k])?.stack }}>
                    {FONTS.map((f) => (
                      <option key={f.name} value={f.name} style={{ fontFamily: f.stack }}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <Slider
              label="Tamaño del texto"
              min={0.7}
              max={1.4}
              step={0.05}
              value={settings.textScale}
              def={D.textScale}
              onChange={(v) => set('textScale', v)}
              display={`${Math.round(settings.textScale * 100)}%`}
            />
          </Section>
        );

      case 'page':
        return <PageSection page={page} geo={geo} onPage={onPage} />;

      case 'config':
        return <ConfigSection {...config} />;
    }
  };

  return (
    <aside className="flex h-full flex-none flex-col border-r border-slate-800 bg-slate-950" style={{ width }}>
      <header className="space-y-3 border-b border-slate-800 px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <Banknote className="text-amber-400" size={20} />
            <h1 className="font-display text-lg font-semibold tracking-wide text-white">Datos para transferencia</h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {preset} · {pageMm} · margen {page.margin.toFixed(2)} cm · {exportDpi} DPI
          </p>
        </div>
        <SearchBox ref={searchRef} query={query} onQuery={onQuery} onKeyDown={onSearchKey} />
      </header>

      {!searching && active && <SectionBar active={active} onOpen={openSection} onHome={() => openSection(null)} />}

      <div ref={contentRef} className="panel-scroll flex-1 overflow-y-auto">
        {searching ? (
          <SearchResults results={results} selected={selected} onHover={setSelected} onPick={pick} />
        ) : active ? (
          <>
            {notice && (
              <div className="mx-5 mt-3 flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                <Info size={13} className="mt-px flex-none" />
                {notice}
              </div>
            )}
            {renderSection(active)}
          </>
        ) : (
          <SectionGallery summaries={summaries} onOpen={openSection} />
        )}
      </div>

      <footer className="border-t border-slate-800 bg-slate-950 p-4">
        {(overflow || !clabeOk) && (
          <div className="mb-3 space-y-1">
            {!clabeOk && (
              <button type="button" onClick={() => goTo('account', 'CLABE interbancaria')} className="flex w-full items-start gap-1.5 text-left text-[11px] text-red-300 hover:text-red-200">
                <TriangleAlert size={13} className="mt-px flex-none" /> La CLABE no es válida: revísala antes de imprimir.
              </button>
            )}
            {overflow && (
              <div className="flex items-start gap-1.5 text-[11px] text-amber-300">
                <TriangleAlert size={13} className="mt-px flex-none" /> El contenido no cabe en la hoja: baja el tamaño del texto o del QR, o quita pasos.
              </div>
            )}
          </div>
        )}
        <div className="mb-3 space-y-1">
          <div className="text-[11px] text-slate-400">Calidad de exportación</div>
          <Segmented
            options={EXPORT_DPI_OPTIONS.map((dpi) => ({ value: dpi, label: `${dpi} DPI` }))}
            value={settings.exportDpi}
            def={D.exportDpi}
            onChange={(v) => set('exportDpi', v)}
          />
          {tooBig && (
            <div className="text-[11px] text-amber-300/90">
              Ojo: {exportPx.w} × {exportPx.h} px supera el límite de {MAX_EXPORT_SIDE} px por lado; el PNG saldría reducido y no a tamaño real. Usa una resolución menor.
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onExport}
          disabled={exporting}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 px-3 py-3 text-sm font-semibold text-white shadow hover:bg-emerald-500 disabled:cursor-wait disabled:opacity-70"
        >
          {exporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
          {exporting ? 'Generando PNG…' : `Descargar PNG Alta Resolución (${exportDpi} DPI)`}
        </button>
        <div className="mt-2 text-center text-[11px] text-slate-500">
          {exportMsg || `${exportPx.w} × ${exportPx.h} px · ${exportDpi} DPI · incluye margen de ${page.margin.toFixed(2)} cm`}
        </div>
      </footer>
    </aside>
  );
}
