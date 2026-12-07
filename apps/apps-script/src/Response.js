/** @param {AppConfig} config */
function getProductsPayload(config) {
  return {
    ok: /** @type {const} */ (true),
    apiVersion: API_VERSION,
    generatedAt: new Date().toISOString(),
    data: { products: readPublicProducts(config) },
  };
}

/** @param {AppConfig} config */
function getCatalogPayload(config) {
  return {
    ok: /** @type {const} */ (true),
    apiVersion: API_VERSION,
    generatedAt: new Date().toISOString(),
    data: {
      site: readSiteContent(),
      categories: readPublicCategories(),
      benefits: readPublicBenefits(),
      products: readPublicProducts(config),
    },
  };
}

/**
 * @param {unknown} payload
 * @returns {GoogleAppsScript.Content.TextOutput}
 */
function jsonOutput(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
