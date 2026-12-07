/**
 * @typedef {Object} PublicCategory
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {string|null} imageUrl
 * @property {number} order
 */

/**
 * @typedef {Object} PublicBenefit
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {'sparkles'|'gift'|'heart'|'truck'} icon
 * @property {number} order
 */

/**
 * @typedef {Object} SiteContent
 * @property {{name: string, tagline: string}} brand
 * @property {{enabled: boolean, text: string}} announcement
 * @property {{homeLabel: string, collectionsLabel: string, catalogLabel: string, storyLabel: string, contactLabel: string}} navigation
 * @property {{eyebrow: string, title: string, highlight: string, description: string, primaryLabel: string, secondaryLabel: string, note: string}} hero
 * @property {{eyebrow: string, title: string, description: string, itemLabel: string, actionLabel: string}} collections
 * @property {{eyebrow: string, title: string, description: string, allLabel: string, searchPlaceholder: string, searchLabel: string, filtersLabel: string, featuredLabel: string, openProductLabel: string, closeProductLabel: string, productDescriptionLabel: string, productCodeLabel: string, pricePrefix: string, placeholderLabel: string, unknownCategoryLabel: string, resultSingular: string, resultPlural: string, emptyTitle: string, emptyDescription: string}} catalog
 * @property {{eyebrow: string, title: string, description: string, mark: string}} story
 * @property {{eyebrow: string, title: string, description: string, whatsappLabel: string, instagramLabel: string, pendingMessage: string, whatsappUrl: string|null, instagramUrl: string|null, email: string|null}} contact
 * @property {{description: string, location: string}} footer
 */

/** @returns {PublicCategory[]} */
function readPublicCategories() {
  return CLIENT_CONTENT.categories;
}

/** @returns {PublicBenefit[]} */
function readPublicBenefits() {
  return CLIENT_CONTENT.benefits;
}

/** @returns {SiteContent} */
function readSiteContent() {
  return readClientSiteContent();
}

/** @param {unknown} value @returns {string|null} */
function sanitizeEmail(value) {
  const result = sanitizeText(value, 254);
  if (!result) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result)) throw new Error('Invalid contact email');
  return result;
}
