# Changelog

Los cambios importantes se documentan en este archivo. El proyecto sigue
[Versionamiento Semántico](https://semver.org/lang/es/).

## [Unreleased]

### Added

- Identidad visual responsive de Variedades MOMO basada en su logo y paleta oficial.
- Catálogo de productos administrable desde la pestaña Mis productos de Google Sheets.
- Componentes reutilizables, filtros por categoría, búsqueda y navegación móvil.
- Ficha emergente accesible con detalle completo de cada producto y fondo difuminado.
- Estados de carga y error responsive con retroalimentación accesible y opción de reintento.

- Promociones opcionales con precio anterior tachado en tarjetas y detalle.
- Fotos públicas de Drive y generación reproducible del archivo de Apps Script.

### Changed

- El endpoint principal de Apps Script ahora entrega el catálogo completo y conserva compatibilidad
  con la respuesta anterior de productos.
- El encabezado permanece visible durante el desplazamiento de la página.
- Tarjetas compactas con imágenes completas y precios alineados; renovación visual de la portada.
- Los anclajes del menú compensan la altura real del encabezado y el menú móvil utiliza iconos SVG.

- Lectura sin caché desde una única hoja, con actualización cada 10 segundos mientras la página está visible.
- Eliminado el formato antiguo de múltiples hojas y los códigos técnicos visibles para clientes.

## [0.1.0] - 2026-10-21

### Added

- Monorepo con frontend, contrato compartido y API de Google Apps Script.
- Catálogo React ejecutable con datos simulados.
- Endpoint público de solo lectura con validación, lista permitida de campos y caché.
- Documentación de arquitectura, seguridad, versionamiento y configuración de Google.
- Validaciones automáticas de formato, lint, tipos, pruebas y compilación.
