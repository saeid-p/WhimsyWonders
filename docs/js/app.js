import { loadCatalog } from "./catalog.js";
import { renderCatalog, renderCollections, renderError, renderFilters } from "./render.js";

const COLLECTIONS = [
  { name: "Personalized Signs & Learning", icon: "✎", caption: "Custom names and learning signs" },
  { name: "Nursery Friends & Woodland", icon: "✿", caption: "Hand-painted animal characters" },
  { name: "Dinosaur Adventures", icon: "✦", caption: "A prehistoric little world" },
  { name: "Space & Sky Adventures", icon: "☾", caption: "Astronauts and sky explorers" },
  { name: "Faith & Spiritual Art", icon: "✧", caption: "Meaningful faith-inspired designs" },
  { name: "Photo Keepsakes", icon: "▧", caption: "Engraved wood frames" },
  { name: "Animal Piggy Banks", icon: "♡", caption: "Whimsical wooden banks" },
  { name: "Dreamy Wall Accents", icon: "☼", caption: "Clouds, moons, stars, and more" }
];

const elements = {
  collections: document.querySelector("#collection-cards"),
  filters: document.querySelector("#category-filters"),
  search: document.querySelector("#search-input"),
  groupToggle: document.querySelector("#group-toggle"),
  groupToggleLabel: document.querySelector("#group-toggle-label"),
  summary: document.querySelector("#results-summary"),
  catalog: document.querySelector("#catalog")
};

const state = { items: [], activeCategory: "All", query: "", groupByCategory: true };

function updateView() {
  const query = state.query.toLocaleLowerCase();
  const visibleItems = state.items.filter((item) => {
    const matchesCategory = state.activeCategory === "All" || item.category === state.activeCategory;
    const searchable = [item.name, item.listingTitle, item.category, item.description, ...item.tags].join(" ").toLocaleLowerCase();
    return matchesCategory && searchable.includes(query);
  });

  renderCollections(elements.collections, COLLECTIONS, state.items, state.activeCategory, selectCategory);
  renderFilters(elements.filters, COLLECTIONS, state.activeCategory, selectCategory);
  renderCatalog(elements.catalog, elements.summary, visibleItems, state, COLLECTIONS.map(({ name }) => name));
}

function selectCategory(category) {
  state.activeCategory = category;
  updateView();
}

elements.search.addEventListener("input", (event) => {
  state.query = event.currentTarget.value.trim();
  updateView();
});

elements.groupToggle.addEventListener("click", () => {
  state.groupByCategory = !state.groupByCategory;
  elements.groupToggle.setAttribute("aria-pressed", String(state.groupByCategory));
  elements.groupToggleLabel.textContent = state.groupByCategory ? "Grouped" : "All items";
  updateView();
});

try {
  state.items = await loadCatalog();
  updateView();
} catch (error) {
  renderError(elements.catalog, elements.summary, error);
}
