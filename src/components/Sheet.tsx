import { forwardRef, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import QrCode from './QrCode';
import { LogoView } from './ImageUpload';
import { digitsOnly, formatCard, formatClabe } from '../lib/banking';
import { qrPayload } from '../lib/copyLink';
import { conceptParts } from '../lib/concept';
import { ensureContrast, readableText } from '../lib/colors';
import { getFont } from '../lib/fonts';
import type { Images, Settings } from '../lib/types';

interface SheetProps {
  settings: Settings;
  images: Images;
  /** Fecha que usa el ejemplo de concepto. */
  today: Date;
  /** Avisa si el contenido no cabe en la hoja. */
  onOverflow: (overflow: boolean) => void;
}

/** Hoja a tamaño real (unidades cm/pt). Es el nodo que se exporta a PNG. */
const Sheet = forwardRef<HTMLDivElement, SheetProps>(function Sheet({ settings, images, today, onOverflow }, ref) {
  const { page, colors, account, concept, qr, header, steps, textScale: k } = settings;
  const title = getFont(settings.titleFont);
  const body = getFont(settings.bodyFont);
  const pt = (v: number) => `${(v * k).toFixed(2)}pt`;

  // Colores legibles sobre cada fondo
  const text = ensureContrast(colors.text, colors.pageBg, 7);
  const cardText = ensureContrast(colors.text, colors.cardBg, 7);
  const muted = ensureContrast(colors.muted, colors.cardBg, 4.5);
  const mutedPage = ensureContrast(colors.muted, colors.pageBg, 4.5);
  const accent = ensureContrast(colors.accent, colors.pageBg, 3);
  const accentOnCard = ensureContrast(colors.accent, colors.cardBg, 3);
  const onAccent = readableText(colors.accent);

  const clabe = digitsOnly(account.clabe);
  const parts = conceptParts(concept, today);
  const items = steps.items.filter((s) => s.trim());
  const showLogo = header.showLogo && images.logo;

  // Detección de contenido desbordado (para avisar en el panel). Se vuelve a medir cuando
  // cambia el tamaño de algún bloque y cuando terminan de cargar las fuentes.
  const contentRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const check = () => onOverflow(el.scrollHeight > el.clientHeight + 1);
    check();
    const ro = new ResizeObserver(check);
    Array.from(el.children).forEach((c) => ro.observe(c));
    let alive = true;
    void document.fonts?.ready.then(() => alive && check());
    return () => {
      alive = false;
      ro.disconnect();
    };
  });

  const card: CSSProperties = { background: colors.cardBg, borderRadius: '0.45cm', padding: '0.55cm 0.7cm', color: cardText };
  const label = (children: ReactNode, color = muted): ReactNode => (
    <div style={{ fontSize: pt(9), fontWeight: body.strong, letterSpacing: '0.12em', textTransform: 'uppercase', color }}>{children}</div>
  );
  const big = (size: number): CSSProperties => ({ fontFamily: title.stack, fontWeight: title.bold, fontSize: pt(size), lineHeight: 1.15 });

  return (
    <div
      ref={ref}
      className="sheet"
      style={{
        width: `${page.w}cm`,
        height: `${page.h}cm`,
        padding: `${page.margin}cm`,
        background: colors.pageBg,
        color: text,
        fontFamily: body.stack,
        fontWeight: body.regular,
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      <div
        ref={contentRef}
        style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.5cm', overflow: 'hidden' }}
      >
        {/* Encabezado */}
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6cm', paddingBottom: '0.35cm', borderBottom: `0.12cm solid ${accent}` }}>
          {showLogo && images.logo && (
            <div style={{ height: `${header.logoHeightCm}cm`, width: `${header.logoHeightCm * 1.6}cm`, flex: 'none' }}>
              <LogoView logo={images.logo} alt="Logo" />
            </div>
          )}
          <div style={{ textAlign: showLogo ? 'left' : 'center' }}>
            {header.businessName.trim() && (
              <div style={{ fontSize: pt(14), fontWeight: body.strong, color: mutedPage, letterSpacing: '0.04em' }}>{header.businessName}</div>
            )}
            <div style={{ ...big(26), color: accent }}>{header.title}</div>
          </div>
        </header>

        {/* Datos bancarios */}
        <section style={{ ...card, display: 'flex', flexDirection: 'column', gap: '0.35cm' }}>
          <div>
            {label('Titular')}
            <div style={{ ...big(19), wordBreak: 'break-word' }}>{account.holder || '—'}</div>
          </div>
          <div>
            {label('Banco')}
            <div style={big(17)}>{account.bank || '—'}</div>
          </div>
          <div>
            {label('CLABE interbancaria · 18 dígitos', accentOnCard)}
            <div style={{ ...big(31), fontVariantNumeric: 'tabular-nums', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
              {clabe ? formatClabe(clabe, account.clabeGrouping) : '—'}
            </div>
            {clabe && account.clabeGrouping !== 'none' && account.clabeNote.trim() && (
              <div style={{ fontSize: pt(10), fontWeight: body.strong, color: muted, marginTop: '0.05cm' }}>{account.clabeNote}</div>
            )}
          </div>
          {(account.showAccount || account.showCard) && (
            <div style={{ display: 'flex', gap: '0.8cm', flexWrap: 'wrap' }}>
              {account.showAccount && (
                <div>
                  {label('Número de cuenta')}
                  <div style={{ ...big(15), fontVariantNumeric: 'tabular-nums' }}>{digitsOnly(account.accountNumber) || '—'}</div>
                </div>
              )}
              {account.showCard && (
                <div>
                  {label('Tarjeta (depósitos)')}
                  <div style={{ ...big(15), fontVariantNumeric: 'tabular-nums' }}>{formatCard(account.card) || '—'}</div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* QR + concepto */}
        <section style={{ display: 'flex', gap: '0.6cm', alignItems: 'stretch' }}>
          {qr.show && clabe && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.05cm',
                padding: '0.1cm 0.1cm 0.3cm',
                border: `0.06cm solid ${accent}`,
                borderRadius: '0.45cm',
                background: '#ffffff',
                flex: 'none',
              }}
            >
              <QrCode value={qrPayload(qr.content, account)} cfg={qr} upload={images.qrIcon} />
              {qr.caption.trim() && (
                <div style={{ fontSize: pt(10), fontWeight: body.strong, color: '#374151', textAlign: 'center', maxWidth: `${qr.sizeCm}cm` }}>{qr.caption}</div>
              )}
            </div>
          )}
          <div style={{ ...card, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.3cm' }}>
            <div style={{ ...big(18), color: accentOnCard }}>Concepto</div>
            {concept.instruction.trim() && <div style={{ fontSize: pt(12), lineHeight: 1.35 }}>{concept.instruction}</div>}
            <div>
              {label('Ejemplo')}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.2cm', marginTop: '0.12cm' }}>
                {parts.map((p, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.06cm' }}>
                    <div
                      style={{
                        ...big(21),
                        background: '#ffffff',
                        color: '#111827',
                        border: `0.05cm dashed ${accentOnCard}`,
                        borderRadius: '0.2cm',
                        padding: '0.1cm 0.3cm',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {p.text}
                    </div>
                    {p.label && <div style={{ fontSize: pt(8), fontWeight: body.strong, color: muted, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{p.label}</div>}
                  </div>
                ))}
              </div>
            </div>
            {concept.note.trim() && <div style={{ fontSize: pt(10), fontWeight: body.strong, color: muted }}>{concept.note}</div>}
          </div>
        </section>

        {/* Instrucciones */}
        {steps.show && items.length > 0 && (
          <section>
            {steps.title.trim() && <div style={{ ...big(16), color: accent, marginBottom: '0.25cm' }}>{steps.title}</div>}
            <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.2cm' }}>
              {items.map((s, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.3cm', fontSize: pt(12), lineHeight: 1.35 }}>
                  <span
                    style={{
                      flex: 'none',
                      width: pt(20),
                      height: pt(20),
                      borderRadius: '50%',
                      background: colors.accent,
                      color: onAccent,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: title.bold,
                      fontFamily: title.stack,
                      fontSize: pt(11),
                    }}
                  >
                    {i + 1}
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Mensaje final */}
        {settings.footer.trim() ? (
          <footer style={{ ...big(15), color: accent, textAlign: 'center' }}>{settings.footer}</footer>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
});

export default Sheet;
