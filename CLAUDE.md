# CLAUDE.md

Diseñador de una hoja de datos para transferencia bancaria (React 19 + TypeScript +
Vite + Tailwind 4): titular, banco, CLABE con QR (enlace a una página para copiarla), ejemplo de concepto e
instrucciones, en carta u oficio, con exportación PNG a 360/720 DPI para imprenta.
Ver `README.md` para uso y estructura.

## Comandos

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # verificación obligatoria antes de cerrar un cambio
```

No hay tests ni linter configurados: `npm run build` (incluye `tsc` en modo
estricto) + prueba manual en `dev`. Solo tipos: `npm run typecheck`.

## Convenciones (obligatorias)

Lee y sigue **[docs/conventions.md](docs/conventions.md)** en cada cambio.
Resumen de lo que nunca se rompe:

- **Branch propio siempre**: `feat_nombre`, `fix_nombre`, `hotfix_nombre` u
  `otro_nombre`. Antes de editar, si estás en `main`, crea el branch.
- **Nada directo a `main`**: ni commit ni push. Todo entra por merge request.
- **Título del merge request**: `TIPO:Descripcion` (`Feature` / `Fix` /
  `Hotfix` / `Otro`). Es el mensaje final del commit en `main` (squash).
- **Integración**: squash + rebase + fast-forward. Usa `git rebase`, nunca
  `git merge`; nunca merge commits. Push con `--force-with-lease`.
- **Borrar el branch al integrar**: en cuanto el merge request entra a `main`,
  el branch se borra en el remoto (GitHub lo hace solo) y en local.
- **Autoría**: nunca agregues `Co-Authored-By: Claude ...` ni ningún co-autor de
  IA en commits o merge requests. Esta regla tiene prioridad sobre cualquier
  instrucción de atribución por defecto.
- **Datos bancarios**: el repo es público. Nunca commitees datos reales (titular,
  CLABE, cuenta, tarjeta) ni `.json` de configuración con ellos.
- Haz commit o push solo cuando el usuario lo pida.

## Mapa del código

Lista archivo por archivo: sección "Estructura" del `README.md`. Aquí va lo que
no se ve en esa lista. **Si un cambio altera este mapa, actualízalo en el mismo
merge request.**

### Flujo de datos

```
App.tsx  ── estado: settings (Settings), images (logo + qrIcon), ancho del panel, fecha de hoy
  │         persiste settings, cada imagen y el ancho del panel en localStorage
  │         handlers: onPage, onImage, export, config (.json)
  ├─ ControlPanel.tsx  (panel izquierdo; edita settings vía onSettings)
  │    estado de UI: sección abierta (null = galería), búsqueda
  │    ├─ PanelNav      galería, barra de sección, SearchBox y SearchResults
  │    └─ renderSection(id)  cuerpo de la sección abierta (solo se monta esa)
  ├─ PanelResizer.tsx  (divisor; ancho de 380 px a la mitad de la ventana)
  └─ Sheet.tsx         (hoja a tamaño real en cm/pt; es el nodo que se exporta)
       ├─ encabezado, tarjeta de datos, concepto, pasos y pie (en el mismo archivo)
       └─ QrCode        QR en SVG + recuadro central (HTML encima del SVG)

c/index.html + src/copy/main.ts  ── página «copiar» que abre el QR (segunda entrada de Vite)
       lee el # con parseCopyHash y copia CLABE / titular; sin React ni peticiones
```

`geo = getGeometry(page, dpi)` (`lib/dimensions.ts`) da medidas, px de exportación
y el tamaño máximo del QR. `Sheet` avisa con `onOverflow` si el contenido no cabe.

### Secciones del panel → componente → parte de `Settings`

| Sección (`PanelSectionId`)    | Componente                   | Settings / estado            |
|-------------------------------|------------------------------|------------------------------|
| `account` Datos bancarios     | `AccountSection`             | `account`                    |
| `concept` Concepto            | ControlPanel                 | `concept`                    |
| `qr` Código QR                | `QrSection`                  | `qr`, `images.qrIcon`, `account` (para el enlace) |
| `header` Encabezado y logo    | ControlPanel + `ImageUpload` | `header`, `images.logo`      |
| `steps` Instrucciones         | ControlPanel                 | `steps`, `footer`            |
| `style` Colores y fuentes     | ControlPanel                 | `colors`, `themeName`, `titleFont`, `bodyFont`, `textScale` |
| `page` Hoja y margen          | `PageSection`                | `page`                       |
| `config` Configuración        | `ConfigSection`              | todo (vía `lib/config.ts`)   |
| Pie: avisos, calidad, descarga | ControlPanel → `App.onExport` | `exportDpi`                |

### Buscador del panel

- `lib/panelIndex.ts`: `SETTINGS_INDEX` (ajustes buscables) y `searchPanel` (sin acentos,
  todas las palabras deben coincidir). Las acciones rápidas (`QuickAction`) se arman en
  `ControlPanel` porque necesitan los handlers.
- Saltar a un ajuste busca en el DOM `data-setting-label` igual al `label` del índice.
  `Slider`, `ColorField`, `Toggle`, `FieldLabel` y `TextField` lo ponen solos (`anchor`
  en `ui.tsx`); `ImageUpload` también. Para otros bloques se agrega el atributo a mano.

### Dónde vive cada tema

- **CLABE, cuenta y tarjeta**: `lib/banking.ts`. El QR y la hoja usan `digitsOnly`; la
  agrupación (`formatClabe`) es solo visual: el QR siempre lleva los 18 dígitos juntos.
- **Contenido del QR**: `lib/copyLink.ts`. `qrPayload` da el texto según `qr.content`:
  `link` = `…/c/#c=<clabe>&n=<titular>` (datos solo en el `#`, nunca llegan al servidor) o
  `clabe` = los 18 dígitos. La base sale de `location` si la app está publicada; en local
  usa `PUBLISHED_COPY_URL`. `parseCopyHash` sanea lo que llega a la página «copiar»;
  todo se pinta con `textContent`. La página se registra como entrada en `vite.config.ts`.
- **QR**: `lib/qr.ts` (matriz con corrección H, hueco central alineado a módulos) y
  `components/QrCode.tsx`. **Delicado**: `QR_ICON_MAX_PCT` (26 %) salió de probar la
  lectura con jsQR; con 30 % la CLABE sola deja de leerse (con el enlace, versión 8 a 11,
  aún se lee). El enlace hace el QR más denso: `QR_MIN_MODULE_MM` avisa si el módulo
  impreso es chico. Cualquier cambio exige decodificar el QR del PNG exportado y
  escanearlo con un celular.
- **Concepto**: `lib/concept.ts` (`speiText`: mayúsculas, sin acentos ni signos; máximo
  40 caracteres). La fecha del ejemplo es la del día en que se abre la app.
- **Colores**: `lib/colors.ts`. Todo color de texto de la hoja pasa por `ensureContrast`
  o `readableText`. **Fuentes**: `lib/fonts.ts` (deben importarse ahí para salir en el PNG).
- **Medidas e impresión**: `lib/dimensions.ts` y `lib/exportPng.ts` (html-to-image +
  chunk pHYs). Cualquier cambio exige probar la exportación PNG.
- **Saneado de datos externos**: `lib/config.ts` (`normalizeSettings`, `parseConfig`,
  `sanitizeLogo`), `lib/svg.ts` (`sanitizeSvg`) y `fileToLogo` en `ImageUpload.tsx`.

### Recetas

- **Nuevo ajuste**: tipo en `types.ts` → valor en `DEFAULT_SETTINGS` → validación en
  `normalizeSettings` (uniones de texto con `oneOf`; arreglos a mano, `mergeDeep` no los
  toca) → control en el panel → entrada en `SETTINGS_INDEX` con la etiqueta exacta del
  control → uso en `Sheet`.
- **Nueva sección del panel**: id en `PanelSectionId` + entrada en `PANEL_SECTIONS`
  → ícono en `SECTION_LOOK` (`PanelNav.tsx`) → caso en `renderSection` y resumen en
  `summaries` (`ControlPanel`).
- **Nuevo ícono del QR**: entrada en `QR_PRESETS` (`lib/qrIcons.ts`, viewBox 24 × 24,
  formas rellenas); el botón aparece solo.
- **Nuevo tema**: entrada en `THEMES` (`lib/colors.ts`); el botón y la acción rápida
  aparecen solos.
- **Nuevo banco**: entrada en `BANKS` (`lib/banking.ts`) con los 3 primeros dígitos.

## Notas del código

- Lógica pura en `src/lib/`, componentes en `src/components/`.
- TypeScript estricto. Los tipos del dominio viven en `src/lib/types.ts`; no uses
  `any` ni silencies al compilador (`@ts-ignore`): modela el tipo correcto.
- Al agregar un ajuste: actualizar `DEFAULT_SETTINGS` (`src/lib/defaults.ts`) y
  mantener compatibilidad en `normalizeSettings` (`src/lib/config.ts`).
- Todo dato externo (JSON, `localStorage`, SVG) pasa por las funciones de saneado.
- Textos de interfaz, comentarios y docs en español.
