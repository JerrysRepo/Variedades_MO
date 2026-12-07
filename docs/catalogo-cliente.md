# Catálogo sencillo para el cliente

El cliente usa una sola pestaña: `Mis productos`. La primera fila contiene las siguientes columnas; `Precio promoción (Q)` es opcional:

| Producto           | Categoría     | Descripción                 | Precio (Q) | Foto | Mostrar | Precio promoción (Q) |
| ------------------ | ------------- | --------------------------- | ---------- | ---- | ------- | -------------------- |
| Vaso personalizado | Vasos y tazas | Vaso de spiderman para todo | 99,99      |      | Sí      | 25                   |

`Precio (Q)` contiene un número sin símbolo. `Foto` acepta una URL HTTPS directa, un enlace compartido de Drive o una celda vacía. En Drive, la foto debe permitir acceso a cualquier persona con el enlace como lector; la web convierte el enlace a una miniatura pública. `Mostrar` acepta Sí/No o casillas TRUE/FALSE de Google Sheets. Los ejemplos de la plantilla deben revisarse antes de publicar. Las listas están preparadas hasta la fila 1000; al ampliarlas, copiar la validación de la fila anterior.

Las categorías disponibles son Vasos y tazas, Papelería creativa, Textiles y Detalles para eventos. Las filas aparecen en el orden de la hoja. Las filas con Mostrar=No no se publican; ocultar visualmente una fila no la retira. Los registros visibles con precio vacío o inválido, categoría desconocida o foto no HTTPS se omiten y quedan registrados en Apps Script. Dos productos de una categoría deben tener nombres distintos.

## Configuración del desarrollador

1. Importar el XLSX como hoja nativa de Google Sheets. Mantener `Mis productos` y los encabezados en la primera fila.
2. Subir todos los archivos de `apps/apps-script/src` al proyecto de Apps Script.
3. Verificar `SPREADSHEET_ID` si se usa una hoja diferente a la de MOMO ya configurada.
4. Configurar, cuando existan, `CONTACT_WHATSAPP_URL`, `CONTACT_INSTAGRAM_URL` y `CONTACT_EMAIL`. Las URLs deben usar HTTPS. No introducir datos ficticios.
5. Publicar una nueva versión como aplicación web y establecer su URL `/exec` como `VITE_API_URL` en el frontend. Reiniciar Vite o recompilar el sitio tras cambiar esta variable.
6. Abrir `/exec?resource=catalog` y comprobar `ok: true`. Cambiar un precio en la hoja y comprobar el catálogo en la siguiente consulta (sin caché en modo sencillo; la web consulta cada 10 segundos mientras está visible).

El modo sencillo conserva el acceso de solo lectura a Sheets. No necesita las pestañas Productos, Categorias, Beneficios ni Contenido. Los textos, beneficios y categorías se mantienen en `ClientContent.js`; modificarlos requiere publicar una nueva versión. Los contactos se administran mediante propiedades y se leen en cada consulta.

Los identificadores se generan a partir del nombre y categoría. Se conservan al ordenar o cambiar precios; cambiar nombre o categoría genera una identidad nueva. No se incluyen códigos técnicos en la hoja. Solo se admite la pestaña `Mis productos`.

## Entrega al cliente

El cliente agrega filas, elige una categoría, escribe el precio y selecciona Sí en Mostrar. Para retirar un producto selecciona No. No necesita entrar en Apps Script. La pestaña permite editar productos; no permite cambiar textos de portada, beneficios ni contactos.

## Actualizar el código publicado

Ejecuta `npm run gas:bundle`. Copia todo `dist/MOMO-Codigo-Apps-Script.txt` en Código.gs (reemplaza el contenido anterior, no lo agregues debajo). Este archivo se genera de los mismos módulos del repositorio, sin modificaciones manuales. Usa este archivo único o los módulos, nunca ambos.

Ejecuta `probarConexionMomo` y actualiza Implementar → Administrar implementaciones → Editar → Nueva versión → Implementar. Conserva la misma URL /exec. Guardar el código sin actualizar la implementación no modifica la API pública.

El modo sencillo lee la hoja en cada consulta, sin caché de catálogo. La web consulta cada 10 segundos mientras está visible y al recuperar el foco. Los cambios aparecen después de guardarse en Sheets y completarse la siguiente petición; Google añade su propia latencia, por lo que no es sincronización instantánea. No se solapan peticiones y se conservan los productos ante un fallo temporal. Los cambios en una foto usando el mismo archivo de Drive pueden seguir sujetos a la caché de imágenes de Google; para sustituirla de forma inequívoca usa un archivo nuevo y su enlace.

El ID técnico se conserva internamente para identificar productos, pero no aparece en el detalle del cliente. La fotografía solo aparece en las filas que tienen Foto; una celda vacía muestra el marcador de fotografía no disponible.

## Promociones

Agrega una columna al final de la tabla, en G1, con el encabezado exacto `Precio promoción (Q)`. No reemplaces `Precio (Q)`: conserva ahí el precio normal. La columna es opcional, y puede ir en otra posición si se conserva el encabezado. Se aceptan números o valores como `119,99`, sin símbolo monetario.

Ejemplo: Precio (Q) = 149,99 y Precio promoción (Q) = 119,99. La web muestra Q 119.99 arriba y Q 149.99 tachado debajo, en la tarjeta y en el detalle. Borra únicamente el valor de promoción para regresar al precio normal. No hay fechas ni activación automática: una promoción válida permanece activa mientras la celda tenga valor.

La promoción debe ser un número no negativo y menor al precio normal. Si es inválida, se ignora, se registra un aviso en Apps Script y el producto sigue visible con su precio normal. Si el precio normal baja por debajo del promocional, la promoción deja de aplicarse. La columna ausente o vacía no genera una promoción. El valor 0 es válido y significa precio promocional gratuito; no se interpreta como celda vacía.

Publica el archivo completo de Apps Script generado con `npm run gas:bundle` como nueva versión de la implementación existente. El frontend también debe estar actualizado. No requiere permisos adicionales de Google. La web continúa consultando cada 10 segundos y al recuperar el foco; la latencia de Google se suma a ese intervalo.
