/**
 * Filter recipes by tags and search text
 *
 * @param {Array} recipes - Array of recipes to filter
 * @param {object} selectedFilters - Filter criteria
 * @param {Array} selectedFilters.tagIds - Tag IDs to match (AND logic)
 * @param {string} selectedFilters.searchText - Search query for title/description
 * @returns {Array} Filtered recipes
 */
const filterRecipes = (recipes, selectedFilters) => {
  return recipes.filter((recipe) => {
    const matchesTags =
      selectedFilters.tagIds.length === 0
        ? true
        : selectedFilters.tagIds.every((tagId) => recipe.tagIds.includes(tagId));
    const matchesSearch =
      selectedFilters.searchText === ''
        ? true
        : recipe.title.toLowerCase().includes(selectedFilters.searchText.toLowerCase()) ||
          recipe.description.toLowerCase().includes(selectedFilters.searchText.toLowerCase());

    return matchesTags && matchesSearch;
  });
};
export default filterRecipes;
