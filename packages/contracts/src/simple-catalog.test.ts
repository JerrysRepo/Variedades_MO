import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { catalogResponseSchema } from './index';

const header = ['Producto', 'Categoría', 'Descripción', 'Precio (Q)', 'Foto', 'Mostrar'];
const product = ['Taza con nombre', 'Vasos y tazas', 'Con tu nombre', 89.5, '', 'Sí'];
function setup(rows: unknown[][]) {
  const logs: string[] = [];
  const properties: Record<string, string> = { SPREADSHEET_ID: 'test' };
  const context = vm.createContext({
    SpreadsheetApp: {
      openById: () => ({
        getSheetByName: (name: string) =>
          name === 'Mis productos' ? { getDataRange: () => ({ getValues: () => rows }) } : null,
      }),
    },
    PropertiesService: {
      getScriptProperties: () => ({ getProperty: (name: string) => properties[name] || null }),
    },
    Utilities: {
      newBlob: (text: string) => ({ getBytes: () => Array.from(new TextEncoder().encode(text)) }),
      DigestAlgorithm: { SHA_256: 'sha256' },
      Charset: { UTF_8: 'utf8' },
      computeDigest: (_type: string, text: string) => [
        ...createHash('sha256').update(text).digest(),
      ],
    },
    Logger: { log: (message: string) => logs.push(message) },
    CacheService: {
      getScriptCache: () => ({
        get: () => {
          throw new Error('Simple catalog must not read cache');
        },
        put: () => {
          throw new Error('Simple catalog must not write cache');
        },
      }),
    },
  });
  for (const file of [
    'Config',
    'ProductsRepository',
    'CatalogRepository',
    'ClientContent',
    'ClientCatalog',
    'Response',
  ]) {
    vm.runInContext(
      readFileSync(new URL(`../../../apps/apps-script/src/${file}.js`, import.meta.url), 'utf8'),
      context,
    );
  }
  return {
    logs,
    properties,
    read: () =>
      catalogResponseSchema.parse(vm.runInContext('getCatalogPayload(getConfig())', context)).data,
  };
}
describe('catálogo sencillo para el cliente', () => {
  it('lee las ediciones de la hoja en la siguiente consulta sin esperar una caché', () => {
    const rows = [header, [...product]];
    const app = setup(rows);
    expect(app.read().products[0].description).toBe('Con tu nombre');
    rows[1][2] = 'Descripción actualizada';
    expect(app.read().products[0].description).toBe('Descripción actualizada');
    expect(app.logs).toEqual([]);
  });
  it('produce el contrato completo desde una sola pestaña y acepta categorías sin acentos', () => {
    const app = setup([header, product, ['Agenda', 'Papeleria creativa', '', '125,50', '', true]]);
    const data = app.read();
    expect(data.products).toHaveLength(2);
    expect(data.products[1].price).toBe(125.5);
    expect(data.categories).toHaveLength(4);
    expect(data.site.contact.whatsappUrl).toBeNull();
    expect(app.logs).toEqual([]);
  });
  it('no publica filas ocultas, precios vacíos, negativos, categorías desconocidas ni fotos HTTP', () => {
    const variants = [
      [5, 'No'],
      [3, ''],
      [3, -1],
      [1, 'Otra'],
      [4, 'http://example.com/photo.png'],
    ] as const;
    const rows = variants.map(([index, value]) => {
      const row: unknown[] = [...product];
      row[index] = value;
      return row;
    });
    expect(setup([header, ...rows]).read().products).toEqual([]);
    const zero = [...product];
    zero[3] = 0;
    expect(setup([header, zero]).read().products[0].price).toBe(0);
  });
  it('conserva identificadores al ordenar y editar precios, y omite duplicados', () => {
    const other = ['Agenda', 'Papelería creativa', '', 100, '', true];
    const first = setup([header, product, other]).read();
    const edited = [...product];
    edited[3] = 95;
    const last = setup([header, other, edited, edited]).read();
    expect(last.products).toHaveLength(2);
    expect(last.products[1].id).toBe(first.products[0].id);
    expect(last.products[1].price).toBe(95);
  });
  it('admite columnas reordenadas y contactos configurados por el desarrollador', () => {
    const app = setup([[...header].reverse(), [...product].reverse()]);
    app.properties.CONTACT_WHATSAPP_URL = 'https://wa.me/50212345678';
    expect(app.read().site.contact.whatsappUrl).toBe('https://wa.me/50212345678');
    expect(app.read().products).toHaveLength(1);
  });
  it('informa de encabezados incompatibles en vez de devolver un catálogo vacío', () => {
    expect(() => setup([['Producto']]).read()).toThrow('Missing required');
  });
});

describe('promociones desde Sheets', () => {
  const headers = [...header, 'Precio promoción (Q)'];
  it('admite coma decimal y conserva el precio normal y la identidad', () => {
    const normal = setup([header, product]).read().products[0];
    const promo = setup([headers, [...product, '69,50']]).read().products[0];
    expect(promo.price).toBe(89.5);
    expect(promo.salePrice).toBe(69.5);
    expect(promo.id).toBe(normal.id);
  });
  it('permite agregar, cambiar y borrar una promoción sin esperar caché', () => {
    const row: unknown[] = [...product, ''];
    const app = setup([headers, row]);
    expect(app.read().products[0].salePrice).toBeNull();
    row[6] = 65;
    expect(app.read().products[0].salePrice).toBe(65);
    row[6] = 60;
    expect(app.read().products[0].salePrice).toBe(60);
    row[6] = '';
    expect(app.read().products[0].salePrice).toBeNull();
  });
  it.each([-1, 89.5, 100, 'texto', true, Infinity])(
    'ignora promoción inválida %s sin ocultar el producto',
    (value) => {
      const app = setup([headers, [...product, value]]);
      const data = app.read();
      expect(data.products).toHaveLength(1);
      expect(data.products[0].salePrice).toBeNull();
      expect(data.products[0].price).toBe(89.5);
      expect(app.logs).toHaveLength(1);
    },
  );
  it('distingue cero de una celda vacía y admite columnas reordenadas', () => {
    const data = setup([[...headers].reverse(), [...product, 0].reverse()]).read();
    expect(data.products[0].salePrice).toBe(0);
    expect(setup([header, product]).read().products[0].salePrice).toBeNull();
  });
});

describe('estructura actual de Mis productos', () => {
  it('lee las siete columnas de la captura e ignora configuración antigua', () => {
    const app = setup([
      [
        'Producto',
        'Categoría',
        'Descripción',
        'Precio (Q)',
        'Foto',
        'Mostrar',
        'Precio promoción (Q)',
      ],
      ['Vaso personalizado', 'Vasos y tazas', 'Vaso de spiderman para todo', '99,99', '', 'Sí', 25],
    ]);
    app.properties.CATALOG_MODE = 'advanced';
    app.properties.PRODUCTS_SHEET_NAME = 'Productos';
    app.properties.CACHE_SECONDS = 'invalido';
    const data = app.read();
    expect(data.products).toHaveLength(1);
    expect(data.products[0]).toMatchObject({
      name: 'Vaso personalizado',
      price: 99.99,
      salePrice: 25,
      imageUrl: null,
    });
    expect(app.logs).toEqual([]);
  });
});
