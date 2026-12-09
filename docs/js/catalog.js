const CATALOG_URL = "./items.json";

export async function loadCatalog() {
  const response = await fetch(CATALOG_URL);
  if (!response.ok) {
    throw new Error(`Catalog request failed (${response.status} ${response.statusText}).`);
  }

  const records = await response.json();
  if (!Array.isArray(records)) {
    throw new TypeError("The catalog must be a JSON array.");
  }

  records.forEach((item, index) => {
    const requiredFields = ["id", "name", "listingTitle", "category", "description", "price", "image", "alt", "shopUrl"];
    const missingField = requiredFields.find((field) => typeof item[field] !== "string" || !item[field].trim());
    if (missingField) {
      throw new TypeError(`Catalog item ${index + 1} is missing a valid "${missingField}" value.`);
    }
    if (!Array.isArray(item.tags) || item.tags.some((tag) => typeof tag !== "string")) {
      throw new TypeError(`Catalog item ${index + 1} must have a string-array "tags" value.`);
    }
    if (item.videoUrl !== undefined && typeof item.videoUrl !== "string") {
      throw new TypeError(`Catalog item ${index + 1} has an invalid "videoUrl" value.`);
    }
  });

  return records;
}
