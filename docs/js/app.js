import { loadCatalog } from "./catalog.js";
import { renderHeroCarousel } from "./hero-carousel.js";
import { initializePortfolio } from "./portfolio.js";
import { renderCatalog, renderError, renderFilters } from "./render.js";
import { observeScrollReveal } from "./scroll-reveal.js";

const COLLECTIONS = [
  { name: "Photo Keepsakes", icon: "▧" },
  { name: "Faith & Spiritual Art", icon: "✧" },
  { name: "Personalized Name Signs", icon: "✎" },
  { name: "Nursery Friends & Woodland", icon: "✿" },
  { name: "Dinosaur Adventures", icon: "✦" },
  { name: "Space & Sky Adventures", icon: "☾" },
  { name: "Animal Piggy Banks", icon: "♡" },
  { name: "Dreamy Wall Accents", icon: "☼" }
];

const elements = {
  filters: document.querySelector("#category-filters"),
  search: document.querySelector("#search-input"),
  groupToggle: document.querySelector("#group-toggle"),
  groupToggleLabel: document.querySelector("#group-toggle-label"),
  summary: document.querySelector("#results-summary"),
  catalog: document.querySelector("#catalog")
};

observeScrollReveal(document.querySelectorAll(".section-heading, .custom-inner"));

const state = { items: [], activeCategory: "All", query: "", groupByCategory: true };

initializePortfolio();

function updateView() {
  const query = state.query.toLocaleLowerCase();
  const visibleItems = state.items.filter((item) => {
    const matchesCategory = state.activeCategory === "All" || item.category === state.activeCategory;
    const searchable = [item.name, item.listingTitle, item.category, item.description, ...item.tags].join(" ").toLocaleLowerCase();
    return matchesCategory && searchable.includes(query);
  });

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
  renderHeroCarousel(document.querySelector("#hero-carousel"), state.items);
  updateView();
} catch (error) {
  const heroStatus = document.querySelector("#hero-carousel .hero-carousel-status");
  heroStatus.textContent = "Featured pieces couldn’t be loaded. Explore the collections below.";
  heroStatus.classList.add("is-error");
  renderError(elements.catalog, elements.summary, error);
}
