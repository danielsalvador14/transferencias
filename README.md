<div align="center">

# Datos para transferencia

Hoja imprimible (carta u oficio) con lo necesario para que un cliente nos pague por
transferencia: titular, banco, CLABE, un QR que entrega la CLABE lista para copiar
y un ejemplo del concepto a usar.

<p>
  <a href="https://react.dev"><img alt="React 19" src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB"></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript 7" src="https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white"></a>
  <a href="https://vite.dev"><img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white"></a>
  <a href="https://tailwindcss.com"><img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS-4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8"></a>
  <a href="https://lucide.dev"><img alt="Lucide" src="https://img.shields.io/badge/Lucide-F56565?style=for-the-badge&logo=lucide&logoColor=white"></a>
  <a href="https://danielsalvador14.github.io/transferencias/"><img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub%20Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white"></a>
</p>

[![Publicación](https://github.com/danielsalvador14/transferencias/actions/workflows/deploy.yml/badge.svg)](https://github.com/danielsalvador14/transferencias/actions/workflows/deploy.yml)

### [Abrir la aplicación →](https://danielsalvador14.github.io/transferencias/)

Sin cuentas ni instalación. Tus datos bancarios no salen de tu navegador.

<img src="docs/media/hoja.png" alt="Hoja tamaño carta con titular, banco, CLABE, QR con un calcetín al centro, ejemplo de concepto 15 DIC JUAN e instrucciones" width="420">

<sub>Descarga real de la aplicación, con datos de ejemplo.</sub>

</div>

## Lo que puedes hacer

- **Datos bancarios con validación**: la CLABE se revisa con su dígito verificador (avisa si hay un error de dedo) y sugiere el banco por sus 3 primeros dígitos. Cuenta y tarjeta son opcionales; la tarjeta se revisa con Luhn.
- **QR con la CLABE**: contiene solo los 18 dígitos. Al escanearlo con la cámara, el celular muestra el número con la opción *Copiar*. No necesita internet ni una página web.
- **Ícono al centro del QR**: calcetín, bolsa, corazón, estrella o banco, o un SVG/PNG propio. El QR usa corrección de errores H y el centro se limita al 26 % del ancho, el máximo que se probó que sigue leyéndose.
- **Concepto por fecha**: la hoja muestra un ejemplo como `15 DIC JUAN` (fecha de compra + nombre), con texto fijo opcional al inicio, en mayúsculas, sin acentos y dentro de los 40 caracteres de SPEI.
- **Instrucciones paso a paso** editables (hasta 6), encabezado con logo, temas de color y 7 fuentes.
- **Buscador** (`Ctrl+K` o `/`) de ajustes y acciones, como en el panel del calendario.
- **Avisos antes de imprimir**: CLABE inválida, contenido que no cabe en la hoja, QR pequeño o de color claro.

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
| **QR** | Solo la CLABE (18 dígitos), corrección H, 3 a 15 cm (predeterminado 6.5 cm), centro de 12 a 26 % |
| **Exportación** | PNG a 360 o 720 DPI con metadato pHYs. Carta a 360 DPI: 3060 × 3960 px |
| **Guardado** | Datos, diseño, logo e ícono del QR se guardan solos en el navegador |

## Privacidad

El repositorio es público: los valores de fábrica son **de ejemplo** (la CLABE de
muestra tiene un dígito verificador válido, pero no es de nadie). Tus datos reales
viven solo en el navegador o en el `.json` que descargues desde **Configuración**;
guárdalo fuera del repositorio.

## Publicación

Cada cambio integrado a `main` se compila y publica solo en
[GitHub Pages](https://danielsalvador14.github.io/transferencias/)
(`.github/workflows/deploy.yml`). También se puede lanzar a mano desde *Actions →
Publicar en GitHub Pages → Run workflow*.

Los datos se guardan por navegador y dominio: para pasar tu hoja de `localhost` a la
versión en línea, descarga la configuración y cárgala allá.

## Estructura

<details>
<summary><b>Ver archivo por archivo</b></summary>

```
docs/
  conventions.md           reglas de branches, merge requests, código y datos bancarios
  media/                   imágenes de este README
public/
  favicon.svg              ícono de la pestaña del navegador
src/
  App.tsx                  estado global, guardado, vista previa escalada, exportación
  components/
    Sheet.tsx              hoja a tamaño real en cm (nodo que se exporta)
    QrCode.tsx             QR en SVG con zona blanca e ícono central
    ControlPanel.tsx       panel lateral: galería, secciones, buscador, acciones y descarga
    AccountSection.tsx     datos bancarios con validación de CLABE y tarjeta
    QrSection.tsx          tamaño, color e ícono central del QR
    PageSection.tsx        tamaño de hoja y margen exterior
    ConfigSection.tsx      descargar / cargar configuración y restablecer todo
    ImageUpload.tsx        subir logo o ícono (SVG saneado o PNG/JPG) y mostrarlo
    PanelNav.tsx           galería de secciones, barra de sección, caja y resultados de búsqueda
    PanelResizer.tsx       divisor arrastrable para el ancho del panel
    ui.tsx                 controles reutilizables
  lib/
    banking.ts             CLABE (verificador, banco, formato), Luhn y formato de tarjeta
    concept.ts             ejemplo de concepto (fecha + nombre) en texto apto para SPEI
    qr.ts                  matriz del QR (corrección H) y hueco central
    qrIcons.ts             íconos prediseñados del centro del QR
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

Para contribuir, sigue [docs/conventions.md](docs/conventions.md).
