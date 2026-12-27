const FEATURED_ITEM_COUNT = 10;
const SWIPE_THRESHOLD = 45;

export function renderHeroCarousel(mount, items) {
  const featuredItems = items.slice(0, FEATURED_ITEM_COUNT);
  if (featuredItems.length === 0) {
    mount.querySelector(".hero-carousel-status").textContent = "No featured pieces are available right now.";
    return;
  }

  mount.replaceChildren();
  const viewport = document.createElement("div");
  viewport.className = "hero-carousel-viewport";
  viewport.setAttribute("aria-live", "off");
  const slides = document.createElement("div");
  slides.className = "hero-carousel-slides";

  featuredItems.forEach((item, index) => {
    const slide = document.createElement("article");
    slide.className = "hero-slide";
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-roledescription", "slide");
    slide.setAttribute("aria-label", `${index + 1} of ${featuredItems.length}: ${item.name}`);
    slide.setAttribute("aria-hidden", String(index !== 0));
    slide.inert = index !== 0;

    const imageWrap = document.createElement("div");
    imageWrap.className = "hero-slide-image-wrap";
    const image = document.createElement("img");
    image.className = "hero-slide-image";
    image.src = item.image;
    image.alt = item.alt;
    image.loading = index === 0 ? "eager" : "lazy";
    image.onerror = () => {
      image.onerror = null;
      image.src = "./images/product-placeholder.svg";
    };
    imageWrap.append(image);

    const copy = document.createElement("div");
    copy.className = "hero-slide-copy";
    const text = document.createElement("div");
    text.className = "hero-slide-text";
    const category = document.createElement("p");
    category.className = "hero-slide-category";
    category.textContent = item.category;
    const title = document.createElement("h2");
    title.className = "hero-slide-title";
    title.textContent = item.name;
    const link = document.createElement("a");
    link.className = "hero-slide-link";
    link.href = item.shopUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "View on Etsy";
    link.setAttribute("aria-label", `View ${item.name} on Etsy`);
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = " ↗";
    link.append(arrow);

    text.append(category, title);
    copy.append(text, link);
    slide.append(imageWrap, copy);
    slides.append(slide);
  });

  viewport.append(slides);
  const controls = document.createElement("div");
  controls.className = "hero-carousel-controls";
  const previous = createControl("Previous product", "‹", "hero-carousel-arrow");
  previous.setAttribute("aria-keyshortcuts", "ArrowLeft");
  const counter = document.createElement("p");
  counter.className = "hero-carousel-counter";
  counter.setAttribute("aria-live", "polite");
  const dots = document.createElement("div");
  dots.className = "hero-carousel-dots";
  dots.setAttribute("role", "group");
  dots.setAttribute("aria-label", "Choose a featured product");
  const next = createControl("Next product", "›", "hero-carousel-arrow");
  next.setAttribute("aria-keyshortcuts", "ArrowRight");
  controls.append(previous, dots, counter, next);
  mount.append(viewport, controls);

  let activeIndex = 0;
  const dotButtons = featuredItems.map((item, index) => {
    const dot = createControl(`Show ${item.name}`, "", "hero-carousel-dot");
    dot.setAttribute("aria-pressed", String(index === 0));
    dot.addEventListener("click", () => showSlide(index));
    dots.append(dot);
    return dot;
  });

  function showSlide(index) {
    activeIndex = (index + featuredItems.length) % featuredItems.length;
    slides.style.transform = `translateX(-${activeIndex * 100}%)`;
    slides.querySelectorAll(".hero-slide").forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.setAttribute("aria-hidden", String(!isActive));
      slide.inert = !isActive;
    });
    dotButtons.forEach((dot, dotIndex) => {
      dot.setAttribute("aria-pressed", String(dotIndex === activeIndex));
    });
    counter.textContent = `${activeIndex + 1} / ${featuredItems.length}`;
  }

  previous.addEventListener("click", () => showSlide(activeIndex - 1));
  next.addEventListener("click", () => showSlide(activeIndex + 1));
  mount.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showSlide(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showSlide(activeIndex + 1);
    }
  });

  let touchStartX = null;
  viewport.addEventListener("pointerdown", (event) => {
    touchStartX = event.pointerType === "touch" ? event.clientX : null;
  });
  viewport.addEventListener("pointerup", (event) => {
    if (touchStartX === null) return;
    const distance = event.clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(distance) >= SWIPE_THRESHOLD) {
      showSlide(activeIndex + (distance < 0 ? 1 : -1));
    }
  });
  viewport.addEventListener("pointercancel", () => {
    touchStartX = null;
  });

  showSlide(0);
}

function createControl(label, text, className) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.setAttribute("aria-label", label);
  button.textContent = text;
  return button;
}
