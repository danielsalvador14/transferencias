<div align="center">

<a href="https://danielsalvador14.github.io/transferencias/"><img src="docs/media/portada.svg" alt="Datos para transferencia: hoja para imprimir con la CLABE, un QR que la copia y el concepto de ejemplo" width="100%"></a>

<p>
  <a href="https://react.dev"><img alt="React 19" src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB"></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript 7" src="https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white"></a>
  <a href="https://vite.dev"><img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white"></a>
  <a href="https://tailwindcss.com"><img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS-4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8"></a>
  <a href="https://lucide.dev"><img alt="Lucide" src="https://img.shields.io/badge/Lucide-F56565?style=for-the-badge&logo=lucide&logoColor=white"></a>
  <a href="https://fontsource.org"><img alt="Fontsource" src="https://img.shields.io/badge/Fontsource-1F2937?style=for-the-badge&logo=googlefonts&logoColor=white"></a>
  <a href="https://danielsalvador14.github.io/transferencias/"><img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub%20Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white"></a>
</p>

[![Publicación](https://github.com/danielsalvador14/transferencias/actions/workflows/deploy.yml/badge.svg)](https://github.com/danielsalvador14/transferencias/actions/workflows/deploy.yml)

### [Abrir la aplicación →](https://danielsalvador14.github.io/transferencias/)

Sin cuentas ni instalación. Tus datos bancarios no salen de tu navegador.

</div>

## Así funciona

Escribe el titular y la CLABE: se valida al momento, se sugiere el banco y el QR se
actualiza solo. Imprime la hoja y préstasela al cliente.

<img src="docs/media/demo.gif" alt="Se escribe el titular y la CLABE; al completar los 18 dígitos se marca como válida, se sugiere el banco STP y la hoja se actualiza" width="100%">

## Lo que puedes hacer

<table>
<tr>
<td width="50%" valign="top">

### Un QR que copia la CLABE

Al escanearlo se abre una página con la CLABE y el titular, cada uno con su botón *Copiar*, en cualquier celular. Si prefieres que funcione sin internet, el QR puede llevar solo los 18 dígitos. Lleva un ícono al centro: calcetín, bolsa, corazón, estrella, banco o tu propio SVG.

<img src="docs/media/qr.gif" alt="Se cambia el ícono del centro del QR y su tamaño">

</td>
<td width="50%" valign="top">

### Concepto por fecha

Un ejemplo como `15 DIC JUAN` para identificar cada compra por su fecha, con texto fijo opcional y en el formato que acepta SPEI.

<img src="docs/media/concepto.gif" alt="Se cambia el formato de fecha y el orden, y se escribe el nombre y un texto fijo; el ejemplo queda TINES 15 DIC LUPITA">

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Todo a un `Ctrl+K`

Busca cualquier ajuste o acción, sin importar los acentos, y salta directo a él.

<img src="docs/media/buscador.gif" alt="Desde el buscador se aplica el tema Vino, se cambia la hoja a oficio y se abre el ajuste de íconos del QR">

</td>
<td width="50%" valign="top">

### Listo para imprimir

PNG a tamaño real, con los DPI guardados en el archivo. Estas tres son descargas reales de la aplicación, con datos de ejemplo.

<img src="docs/media/galeria.png" alt="Tres hojas exportadas con los temas Verde confianza, Vino y Azul banco">

</td>
</tr>
</table>

<img src="docs/media/tendedero.svg" alt="" width="100%">

## Uso

```bash
npm install
npm run dev      # abre http://localhost:5173
npm run build    # chequeo de tipos (tsc) + versión de producción en dist/
```

Antes de imprimir el tiraje, escanea la hoja impresa con 2 o 3 celulares distintos.

## Especificaciones

| Tema | Detalle |
|---|---|
| **Hoja** | Carta 216 × 279 mm (predeterminado), Oficio México 216 × 340 mm o personalizado |
| **Margen** | De 0 a 3 cm (predeterminado 1 cm) |
| **QR** | Enlace a la página «copiar» con la CLABE y el titular, o solo la CLABE (18 dígitos); corrección de errores H, de 3 a 15 cm (predeterminado 6.5 cm); el ícono central ocupa del 12 al 26 % |
| **Concepto** | Fecha de compra + nombre, mayúsculas sin acentos, máximo 40 caracteres (SPEI) |
| **Exportación** | PNG a 360 o 720 DPI con metadato pHYs. Carta a 360 DPI: 3060 × 3960 px |
| **Guardado** | Datos, diseño, logo e ícono del QR se guardan solos en el navegador |

<details>
<summary><b>Todas las funciones en detalle</b></summary>

<br>

- **Datos bancarios**: la CLABE se revisa con su dígito verificador (avisa si hay un error de dedo o si faltan o sobran dígitos) y se sugiere el banco por sus 3 primeros dígitos. En la hoja se puede leer por bloques (banco · plaza · cuenta · verificador), de 4 en 4 o junta; agrupada, lleva debajo una nota editable (predeterminada: «Escríbela toda junta, sin espacios»). Número de cuenta y tarjeta son opcionales; la tarjeta se revisa con el algoritmo de Luhn.
- **QR**: de forma predeterminada lleva un enlace a la página «copiar» (`c/`, publicada junto con la app), con botones para copiar la CLABE y el titular. Los datos van después del `#` del enlace: el navegador no envía esa parte al servidor y la página no hace ninguna petición. Con «Solo la CLABE» lleva los 18 dígitos y no necesita internet, pero cada app de cámara decide qué hacer con el número (algunas lo buscan en Google). Se dibuja como SVG, nítido a cualquier DPI. El ícono central se limita al 26 % del ancho: se probó que hasta ahí se lee aunque el centro quede todo negro, y que con 30 % deja de leerse. Avisa si el QR es muy pequeño, demasiado denso o de un color claro.
- **Concepto**: orden fecha + nombre o nombre + fecha, fecha `15 DIC` o `15 DIC 26`, texto fijo opcional al inicio la instrucción que acompaña al ejemplo y una nota bajo él (predeterminada: «Sin acentos ni ñ»). Se escribe en mayúsculas, sin acentos ni signos, y se cuentan los 40 caracteres de SPEI.
- **Encabezado e instrucciones**: nombre del negocio, título, logo propio (SVG o PNG) y hasta 6 pasos que se pueden editar, reordenar o quitar, más un mensaje final.
- **Colores y fuentes**: 6 temas, 5 colores editables y 7 Google Fonts. Los textos se oscurecen solos si el color elegido no se leería bien sobre su fondo.
- **Panel en galería**: 8 secciones con íconos grandes y un resumen de su estado. El ancho se ajusta arrastrando el divisor y se recuerda.
- **Buscador y acciones rápidas** (`Ctrl+K` o `/`): busca entre secciones, ajustes y acciones (aplicar un tema, cambiar de hoja o DPI, mostrar u ocultar el QR, descargar PNG o configuración). Se navega con ↑ ↓ Enter.
- **Avisos antes de imprimir**: CLABE inválida o contenido que no cabe en la hoja, junto al botón de descarga.
- **Volver atrás**: cada control tiene un botón ↺ (aparece solo si el valor cambió); también hay "Restablecer TODO".
- **Configuración en archivo**: descarga todos los valores en un `.json` (con logo e ícono) y vuelve a cargarlos.

</details>

## Privacidad

El repositorio es público: los valores de fábrica son **de ejemplo** (la CLABE de
muestra tiene un dígito verificador válido, pero no es de nadie). Tus datos reales
viven solo en el navegador o en el `.json` que descargues desde **Configuración**;
guárdalo fuera del repositorio.

## Publicación

Cada cambio integrado a `main` se compila y publica solo en
[GitHub Pages](https://danielsalvador14.github.io/transferencias/)
(`.github/workflows/deploy.yml`). Si el build falla, sigue en línea la última versión
buena. También se puede lanzar a mano desde *Actions → Publicar en GitHub Pages → Run
workflow*.

La página «copiar» queda en `https://danielsalvador14.github.io/transferencias/c/`. En
`localhost` el QR también apunta ahí, así que la página tiene que estar publicada para
probar el QR desde el celular.

Los datos se guardan por navegador y dominio: para pasar tu hoja de `localhost` a la
versión en línea, descarga la configuración y cárgala allá.

## Estructura

<details>
<summary><b>Ver archivo por archivo</b></summary>

```
.core-ai/                  reglas compartidas y receta de repositorios (submódulo)
c/
  index.html               página «copiar» que abre el QR (CLABE y titular con botón Copiar)
docs/
  conventions.md           reglas propias del proyecto (datos bancarios)
  media/                   portada, GIF e imágenes de este README
public/
  favicon.svg              ícono de la pestaña del navegador
src/
  App.tsx                  estado global, guardado, vista previa escalada, exportación
  components/
    Sheet.tsx              hoja a tamaño real en cm (nodo que se exporta)
    QrCode.tsx             QR en SVG con zona blanca e ícono central
    ControlPanel.tsx       panel lateral: galería, secciones, buscador, acciones y descarga
    AccountSection.tsx     datos bancarios con validación de CLABE y tarjeta
    QrSection.tsx          contenido (enlace o solo CLABE), tamaño, color e ícono central del QR
    PageSection.tsx        tamaño de hoja y margen exterior
    ConfigSection.tsx      descargar / cargar configuración y restablecer todo
    ImageUpload.tsx        subir logo o ícono (SVG saneado o PNG/JPG) y mostrarlo
    PanelNav.tsx           galería de secciones, barra de sección, caja y resultados de búsqueda
    PanelResizer.tsx       divisor arrastrable para el ancho del panel
    ui.tsx                 controles reutilizables
  copy/
    main.ts, copy.css      lógica y estilo de la página «copiar» (lee el # del enlace)
  lib/
    banking.ts             CLABE (verificador, banco, formato), Luhn y formato de tarjeta
    concept.ts             ejemplo de concepto (fecha + nombre) en texto apto para SPEI
    qr.ts                  matriz del QR (corrección H) y hueco central
    qrIcons.ts             íconos prediseñados del centro del QR
    copyLink.ts            enlace del QR a la página «copiar»: armarlo y leerlo saneado
    colors.ts              contraste, ensureContrast y temas de la hoja
    dimensions.ts          medidas de hoja, DPI y límites
    exportPng.ts           html-to-image + inserción de los DPI elegidos en el PNG
    defaults.ts            configuración por defecto (datos de ejemplo)
    fonts.ts               Google Fonts auto-hospedadas (Fontsource)
    svg.ts                 limpieza y recoloreado de SVG subidos
    config.ts              exportar / importar / validar la configuración .json
    panelIndex.ts          secciones del panel, índice de ajustes buscables y motor de búsqueda
    types.ts               modelo de dominio (Settings, Account, Concept, QrCfg, etc.)
```

</details>

Para contribuir, sigue las [reglas compartidas](https://github.com/danielsalvador14/core-ai/tree/main/reglas)
y las [propias del proyecto](docs/conventions.md). Después de clonar, `git submodule update --init` descarga las
reglas en `.core-ai/` (la app compila sin ellas).
