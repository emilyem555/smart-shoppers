
function toNumber(value) {
  if ( value === null || value === undefined || value === "" || (typeof value !== "number" && typeof value !== "string") || (typeof value === "string" && value.trim() === "")
  ) {
    return null;
  }

  const number = Number(value);

  if (!Number.isFinite(number) || number < 0) {
    return null;
  }

  return number;
}

export function analyzeAffordability(
  product,
  preferences,
  {
    monthlySpent = null,
    categoryPurchaseCount = null
  } = {}
) {
  const price = toNumber(product.price);
  const budget = toNumber(preferences.budget);
  const category = product.category;
  const spent = toNumber(monthlySpent);

  let budgetLeft = null;
  let withinBudget = null;

  if (price !== null && budget !== null && spent !== null) {
    budgetLeft = Math.round(
      (budget - spent - price) * 100
    ) / 100;

    withinBudget = budgetLeft >= 0;
  }

  const interests = preferences.interests || [];

  const categoryMatch = category
    ? interests.includes(category)
    : null;

  const limits = preferences.limits || {};
  const rawLimit = limits[category];
  const limit = toNumber(rawLimit);
  const count = toNumber(categoryPurchaseCount);

  const timesBoughtRecently =
    category && Number.isInteger(count) ? count : null;

  let withinCategoryLimit = null;

  if (category) {
    if (
      rawLimit === undefined || rawLimit === null || rawLimit === "" ) {
      withinCategoryLimit = true;
    } else if (
      Number.isInteger(limit) &&
      timesBoughtRecently !== null
    ) {
      withinCategoryLimit =
        timesBoughtRecently + 1 <= limit;
    }
  }

  return {
    withinBudget,
    budgetLeft,
    categoryMatch,
    timesBoughtRecently,
    withinCategoryLimit
  };
}
