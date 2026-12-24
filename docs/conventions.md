# Convenciones propias del proyecto

Las reglas comunes (branches, merge requests, autoría, código) están en
[core-ai](https://github.com/danielsalvador14/core-ai/tree/main/reglas) y se cargan desde el
submódulo `.core-ai`. Aquí solo va lo que es exclusivo de este proyecto.

## Datos bancarios

- El repositorio es público: **nunca** se commitean datos bancarios reales
  (titular, CLABE, cuenta, tarjeta) ni archivos `.json` de configuración con ellos.
- Los valores de `DEFAULT_SETTINGS` son de ejemplo y deben verse como tales.
- Los datos reales viven solo en el navegador (`localStorage`) o en el `.json`
  que cada quien guarda fuera del repo.

## Antes de abrir el merge request

- [ ] La exportación PNG se probó si se tocó la hoja o el QR.
- [ ] El QR se escaneó con un celular si se tocó el QR.
