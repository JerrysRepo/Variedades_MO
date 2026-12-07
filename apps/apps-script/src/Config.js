const API_VERSION = 'v1';
const PRODUCTS_SHEET = 'Mis productos';

/**
 * @typedef {Object} AppConfig
 * @property {string} spreadsheetId
 * @property {number} maxProducts
 */

/** @returns {AppConfig} */
function getConfig() {
  const properties = PropertiesService.getScriptProperties();
  return Object.freeze({
    spreadsheetId:
      properties.getProperty('SPREADSHEET_ID') || '1It8fX2Mc4cXslzuHGzrIdSguCnOcDHncD66IbmLGJL0',
    maxProducts: readIntegerProperty(properties, 'MAX_PRODUCTS', 1000, 1, 5000),
  });
}

/**
 * @param {GoogleAppsScript.Properties.Properties} properties
 * @param {string} name
 * @param {number} fallback
 * @param {number} minimum
 * @param {number} maximum
 * @returns {number}
 */
function readIntegerProperty(properties, name, fallback, minimum, maximum) {
  const raw = properties.getProperty(name);
  if (!raw) return fallback;

  const value = Number(raw);
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new Error(`Invalid script property: ${name}`);
  }

  return value;
}
