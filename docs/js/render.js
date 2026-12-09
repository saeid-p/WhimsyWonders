export function renderCollections(mount, collections, activeCategory, onSelect) {
  mount.replaceChildren();

  collections.forEach((collection) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "collection-card";
    button.setAttribute("aria-pressed", String(activeCategory === collection.name));
    button.setAttribute("aria-label", `Show ${collection.name}`);

    const top = document.createElement("span");
    top.className = "collection-card-top";
    const icon = document.createElement("span");
    icon.className = "collection-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = collection.icon;
    top.append(icon);

    const title = document.createElement("span");
    title.className = "collection-title";
    title.textContent = collection.name;
    const caption = document.createElement("span");
    caption.className = "collection-caption";
    caption.textContent = collection.caption;
    button.append(top, title, caption);
    button.addEventListener("click", () => onSelect(collection.name));
    mount.append(button);
  });
}

export function renderFilters(mount, collections, activeCategory, onSelect) {
  mount.replaceChildren();
  const filters = [
    { name: "All collections", icon: "✧", value: "All" },
    ...collections.map((collection) => ({ ...collection, value: collection.name }))
  ];

  filters.forEach((filter) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-button";
    button.setAttribute("aria-pressed", String(activeCategory === filter.value));
    const icon = document.createElement("span");
    icon.className = "filter-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = filter.icon;
    const label = document.createElement("span");
    label.textContent = filter.name;
    button.append(icon, label);
    button.addEventListener("click", () => onSelect(filter.value));
    mount.append(button);
  });
}

export function renderCatalog(mount, summary, items, { groupByCategory, activeCategory }, categoryOrder) {
  summary.textContent = items.length ? "Explore the shop collection" : "No matching shop listings";
  mount.replaceChildren();

  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = "No pieces found. Try a different search or collection.";
    mount.append(empty);
    return;
  }

  const groups = groupByCategory && activeCategory === "All"
    ? categoryOrder.filter((category) => items.some((item) => item.category === category)).map((category) => ({
      category,
      items: items.filter((item) => item.category === category)
    }))
    : [{ category: activeCategory === "All" ? "The collection" : activeCategory, items }];

  groups.forEach(({ category, items: groupItems }) => {
    const section = document.createElement("section");
    section.className = "catalog-group";
    const heading = document.createElement("div");
    heading.className = "catalog-group-heading";
    const title = document.createElement("h3");
    title.textContent = category;
    heading.append(title);

    const grid = document.createElement("div");
    grid.className = "item-grid";
    groupItems.forEach((item) => grid.append(createItemCard(item)));
    section.append(heading, grid);
    mount.append(section);
  });
}

export function renderError(mount, summary, error) {
  console.error("Could not display the Whimsy Wonders Studio catalog.", error);
  summary.textContent = "The showcase could not be loaded.";
  mount.replaceChildren();
  const message = document.createElement("p");
  message.className = "error-message";
  message.textContent = "We couldn’t load the collection just now. Please refresh the page or visit our Etsy shop.";
  mount.append(message);
}

function createItemCard(item) {
  const article = document.createElement("article");
  article.className = "item-card";

  const imageWrap = document.createElement("div");
  imageWrap.className = "item-image-wrap";
  let media;
  if (item.videoUrl) {
    media = document.createElement("video");
    media.className = "item-image item-video";
    media.poster = item.image;
    media.controls = true;
    media.preload = "none";
    media.playsInline = true;
    media.setAttribute("aria-label", `Video preview of ${item.name}`);
    const source = document.createElement("source");
    source.src = item.videoUrl;
    source.type = "video/mp4";
    media.append(source);
  } else {
    media = document.createElement("img");
    media.className = "item-image";
    media.src = item.image;
    media.alt = item.alt;
    media.loading = "lazy";
    media.onerror = () => {
      media.onerror = null;
      media.src = "./images/product-placeholder.svg";
    };
  }
  imageWrap.append(media);

  const copy = document.createElement("div");
  copy.className = "item-copy";
  const name = document.createElement("h4");
  name.textContent = item.name;
  const description = document.createElement("p");
  description.className = "item-description";
  description.textContent = item.description;
  const link = document.createElement("a");
  link.className = "item-link";
  link.href = item.shopUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", `Shop ${item.name} now on Etsy`);
  link.textContent = "Shop Now!";
  const arrow = document.createElement("span");
  arrow.className = "item-link-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  link.append(arrow);
  copy.append(name, description, link);
  article.append(imageWrap, copy);
  return article;
}
