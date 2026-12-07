const CLIENT_PRODUCT_HEADERS = Object.freeze([
  'producto',
  'categoría',
  'descripción',
  'precio (q)',
  'foto',
  'mostrar',
]);

/** @param {unknown} value @returns {string} */
function normalizeClientLabel(value) {
  return String(value === null || value === undefined ? '' : value)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/** @param {AppConfig} config @returns {PublicProduct[]} */
function readClientProducts(config) {
  const sheet = SpreadsheetApp.openById(config.spreadsheetId).getSheetByName(PRODUCTS_SHEET);
  if (!sheet) throw new Error('Missing sheet: Mis productos');
  const rows = sheet.getDataRange().getValues();
  const headers = (rows[0] || []).map(normalizeClientLabel);
  const indexes = createHeaderIndex(
    headers,
    CLIENT_PRODUCT_HEADERS.map(normalizeClientLabel),
    'client product',
  );
  const categories = new Map(
    CLIENT_CONTENT.categories.map((category) => [normalizeClientLabel(category.name), category.id]),
  );
  /** @type {PublicProduct[]} */
  const products = [];
  const ids = new Set();
  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i];
    if (!normalizeBoolean(readCell(row, indexes, 'mostrar'))) continue;
    try {
      const name = sanitizeText(readCell(row, indexes, 'producto'), 160);
      const category = categories.get(normalizeClientLabel(readCell(row, indexes, 'categoria')));
      const rawPrice = readCell(row, indexes, 'precio (q)');
      if (
        !name ||
        !category ||
        String(rawPrice === null || rawPrice === undefined ? '' : rawPrice).trim() === '' ||
        typeof rawPrice === 'boolean'
      )
        throw new Error('Missing name, valid category or price');
      const price = normalizeNumber(rawPrice, -1);
      if (price < 0) throw new Error('Price must not be negative');
      // A name/category identity survives sorting and price edits without client-facing codes.
      const digest = Utilities.computeDigest(
        Utilities.DigestAlgorithm.SHA_256,
        `${category}:${normalizeClientLabel(name)}`,
        Utilities.Charset.UTF_8,
      );
      const id =
        'p-' + digest.map((byte) => ((byte + 256) % 256).toString(16).padStart(2, '0')).join('');
      if (ids.has(id)) throw new Error('Duplicate product name within category');
      const product = {
        id,
        slug: id,
        name,
        category,
        price,
        salePrice: readSalePrice(readCell(row, indexes, 'precio promocion (q)'), price, name),
        currency: 'GTQ',
        description: sanitizeText(readCell(row, indexes, 'descripcion'), 1000),
        imageUrl: sanitizeHttpsUrl(readCell(row, indexes, 'foto')),
        featured: false,
        order: i,
      };
      ids.add(id);
      products.push(product);
    } catch (error) {
      Logger.log(`Skipped client product row ${i + 1}: ${String(error)}`);
    }
  }
  return products.slice(0, config.maxProducts);
}

/** @returns {SiteContent} */
function readClientSiteContent() {
  /** @type {SiteContent} */
  const site = JSON.parse(JSON.stringify(CLIENT_CONTENT.site));
  const properties = PropertiesService.getScriptProperties();
  site.contact.whatsappUrl = sanitizeHttpsUrl(properties.getProperty('CONTACT_WHATSAPP_URL'));
  site.contact.instagramUrl = sanitizeHttpsUrl(properties.getProperty('CONTACT_INSTAGRAM_URL'));
  site.contact.email = sanitizeEmail(properties.getProperty('CONTACT_EMAIL'));
  if (site.contact.whatsappUrl || site.contact.instagramUrl || site.contact.email) {
    site.contact.description =
      'Escríbenos para consultar colores, cantidades y tiempos de entrega. Te ayudamos a preparar tu detalle personalizado.';
  }
  return site;
}
