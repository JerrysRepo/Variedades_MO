/**
 * @typedef {Object} PublicProduct
 * @property {string} id
 * @property {string} slug
 * @property {string} name
 * @property {string} category
 * @property {string} description
 * @property {number} price
 * @property {number|null} [salePrice]
 * @property {string} currency
 * @property {string|null} imageUrl
 * @property {boolean} featured
 * @property {number} order
 */

/** @param {AppConfig} config @returns {PublicProduct[]} */
function readPublicProducts(config) {
  return readClientProducts(config);
}

/**
 * @param {string[]} headers
 * @param {readonly string[]} requiredHeaders
 * @param {string} resourceName
 * @returns {Record<string, number>}
 */
function createHeaderIndex(headers, requiredHeaders, resourceName) {
  /** @type {Record<string, number>} */
  const indexes = {};
  headers.forEach((header, index) => {
    if (header && indexes[header] !== undefined)
      throw new Error(`Duplicate ${resourceName} header: ${header}`);
    indexes[header] = index;
  });

  requiredHeaders.forEach((header) => {
    if (indexes[header] === undefined) {
      throw new Error(`Missing required ${resourceName} header: ${header}`);
    }
  });

  return indexes;
}

/**
 * @param {unknown[]} row
 * @param {Record<string, number>} indexes
 * @param {string} header
 * @returns {unknown}
 */
function readCell(row, indexes, header) {
  return row[indexes[header]];
}

/** @param {unknown} value @returns {boolean} */
function normalizeBoolean(value) {
  if (typeof value === 'boolean') return value;
  const normalized = String(value).trim().toLowerCase();
  return ['1', 'true', 'si', 'sí', 'yes'].includes(normalized);
}

/** @param {unknown} value @param {number} fallback @returns {number} */
function normalizeNumber(value, fallback) {
  if (value === '' || value === null || value === undefined) return fallback;
  const normalized = typeof value === 'string' ? value.replace(',', '.').trim() : value;
  const number = Number(normalized);
  if (!Number.isFinite(number)) throw new Error('Invalid numeric value');
  return number;
}

/** @param {unknown} value @param {number} maximumLength @returns {string} */
function sanitizeText(value, maximumLength) {
  // Los controles se eliminan intencionalmente del texto público.
  // eslint-disable-next-line no-control-regex
  const controls = /[\u0000-\u001f\u007f-\u009f]/g;
  return String(value === null || value === undefined ? '' : value)
    .replace(controls, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maximumLength);
}

/** @param {unknown} value @returns {string|null} */
function sanitizeHttpsUrl(value) {
  const result = sanitizeText(value, 2048);
  if (!result) return null;
  if (!/^https:\/\/[^\s]+$/i.test(result)) throw new Error('Invalid image URL');
  return result;
}

/** An invalid optional promotion must not remove the product from the catalog.
 * @param {unknown} value @param {number} price @param {string} name
 * @returns {number|null}
 */
function readSalePrice(value, price, name) {
  if (value === null || value === undefined || String(value).trim() === '') return null;
  try {
    if (typeof value !== 'string' && typeof value !== 'number') throw new Error('Not a number');
    const amount = normalizeNumber(value, -1);
    if (amount < 0 || amount >= price) throw new Error('Promotion must be below regular price');
    return amount;
  } catch (error) {
    Logger.log('Ignored invalid promotion for ' + name + ': ' + String(error));
    return null;
  }
}
