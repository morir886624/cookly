const PLACEHOLDER_BASE = '/photos/recipes-placeholders';

const TAG_PRIORITY = [12, 13, 14, 15, 2, 1, 11, 9, 7, 8, 5, 6, 3, 4, 10];

const PLACEHOLDER_BY_TAG_ID = {
  1: `${PLACEHOLDER_BASE}/vegetarien.jpg`,
  2: `${PLACEHOLDER_BASE}/vegan.jpg`,
  3: `${PLACEHOLDER_BASE}/gluten-free.jpg`,
  4: `${PLACEHOLDER_BASE}/lactose-free.jpg`,
  5: `${PLACEHOLDER_BASE}/rapide.jpg`,
  6: `${PLACEHOLDER_BASE}/economic.jpg`,
  7: `${PLACEHOLDER_BASE}/proteine.jpg`,
  8: `${PLACEHOLDER_BASE}/leger.jpg`,
  9: `${PLACEHOLDER_BASE}/reconfortant.jpg`,
  10: `${PLACEHOLDER_BASE}/congelable.jpg`,
  11: `${PLACEHOLDER_BASE}/epice.jpg`,
  12: `${PLACEHOLDER_BASE}/indien.jpg`,
  13: `${PLACEHOLDER_BASE}/mediterannee.jpg`,
  14: `${PLACEHOLDER_BASE}/maghrebin.jpg`,
  15: `${PLACEHOLDER_BASE}/italienne.jpg`,
};

/**
 * @param {Array<{ tagId: number }>} tagIds
 * @returns {string} URL of the most relevant placeholder image
 */
export function getRecipePlaceholder(tagIds = []) {
  const matchedId = TAG_PRIORITY.find((id) => tagIds.includes(id));
  return PLACEHOLDER_BY_TAG_ID[matchedId] ?? `${PLACEHOLDER_BASE}/reconfortant.jpg`;
}
