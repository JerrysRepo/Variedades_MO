# Configuración de Google para MOMO

La API utiliza únicamente la pestaña `Mis productos`. Sus columnas son Producto, Categoría, Descripción, Precio (Q), Foto, Mostrar y Precio promoción (Q). La última es opcional. No agregues columnas de id, slug, moneda, activo u orden: la API genera esos datos internos para la web.

Consulta [la guía del catálogo](catalogo-cliente.md) para las reglas de productos y promociones.

1. Mantén la hoja actual y sus encabezados. El código tiene configurado el identificador de la hoja de MOMO. `SPREADSHEET_ID` permite cambiarlo si se migra a otra hoja.
2. Ejecuta `npm run gas:bundle` en el repositorio y reemplaza el contenido completo de Código.gs con `dist/MOMO-Codigo-Apps-Script.txt`. No mezcles este archivo con copias antiguas de las mismas funciones.
3. Guarda y ejecuta `probarConexionMomo`.
4. Actualiza la implementación existente: Implementar → Administrar implementaciones → Editar → Nueva versión → Implementar. Mantén la misma URL /exec.
5. Configura esa URL en `apps/web/.env.local` como `VITE_API_URL`. Reinicia Vite o recompila si cambias la URL.

El acceso a la hoja sigue siendo de solo lectura. Los textos de la página, categorías y beneficios se mantienen en `ClientContent.js`. Las propiedades opcionales de contacto son `CONTACT_WHATSAPP_URL`, `CONTACT_INSTAGRAM_URL` y `CONTACT_EMAIL`. `MAX_PRODUCTS` limita los productos publicados (1000 por defecto).

No existen modos alternativos ni caché del catálogo. Las antiguas propiedades CATALOG_MODE, CACHE_SECONDS y los nombres de pestañas del formato anterior se ignoran y pueden borrarse. No es necesario modificar la hoja ni crear pestañas adicionales.
