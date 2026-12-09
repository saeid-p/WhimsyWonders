const PORTFOLIO_URL = "./portfolio.json";
const CATEGORY_ICONS = new Map([
  ["Wood Art & Wall Decor", "▧"],
  ["Photo Keepsakes", "▧"],
  ["Cultural & Faith Art", "✧"],
  ["Halloween & Seasonal", "☼"],
  ["Personalized Name Signs", "✎"],
  ["Custom Merchandise", "◇"]
]);

export async function initializePortfolio() {
  const filters = document.querySelector("#portfolio-filters");
  const summary = document.querySelector("#portfolio-summary");
  const gallery = document.querySelector("#portfolio-grid");
  const lightbox = document.querySelector("#portfolio-lightbox");
  const lightboxImage = lightbox.querySelector(".portfolio-lightbox-image");
  const lightboxVideo = lightbox.querySelector(".portfolio-lightbox-video");
  const lightboxVideoSource = lightboxVideo.querySelector("source");
  const lightboxCaption = lightbox.querySelector(".portfolio-lightbox-caption");
  const closeButton = lightbox.querySelector(".portfolio-lightbox-close");
  const previousButton = lightbox.querySelector(".portfolio-lightbox-previous");
  const nextButton = lightbox.querySelector(".portfolio-lightbox-next");

  try {
    const response = await fetch(PORTFOLIO_URL);
    if (!response.ok) {
      throw new Error(`Portfolio request failed (${response.status} ${response.statusText}).`);
    }

    const projects = await response.json();
    if (!Array.isArray(projects)) {
      throw new TypeError("The portfolio must be a JSON array.");
    }

    projects.forEach((project, index) => {
      const requiredFields = ["id", "title", "category", "image", "alt"];
      const missingField = requiredFields.find((field) => typeof project[field] !== "string" || !project[field].trim());
      if (missingField) {
        throw new TypeError(`Portfolio project ${index + 1} is missing a valid "${missingField}" value.`);
      }
      if (!project.image.startsWith("./images/")) {
        throw new TypeError(`Portfolio project "${project.id}" must use a local image path.`);
      }
      if (project.videoUrl !== undefined &&
        (typeof project.videoUrl !== "string" || !project.videoUrl.startsWith("./images/"))) {
        throw new TypeError(`Portfolio project "${project.id}" must use a local video path.`);
      }
    });

    const categories = [...new Set(projects.map(({ category }) => category))];
    let activeCategory = null;
    let currentProjects = [];
    let activeProjectIndex = -1;

    function showProject(index) {
      const project = currentProjects[index];
      activeProjectIndex = index;
      lightboxCaption.textContent = project.title;
      lightboxVideo.pause();

      if (project.videoUrl) {
        lightboxImage.hidden = true;
        lightboxVideo.hidden = false;
        lightboxVideo.setAttribute("aria-label", `Play video: ${project.title}`);
        lightboxVideo.poster = project.image;
        lightboxVideoSource.src = project.videoUrl;
        lightboxVideo.load();
      } else {
        lightboxVideo.hidden = true;
        lightboxVideo.removeAttribute("aria-label");
        lightboxVideo.removeAttribute("poster");
        lightboxVideoSource.removeAttribute("src");
        lightboxVideo.load();
        lightboxImage.hidden = false;
        lightboxImage.src = project.image;
        lightboxImage.alt = project.alt;
      }
    }

    function navigateProject(direction) {
      activeProjectIndex = (activeProjectIndex + direction + currentProjects.length) % currentProjects.length;
      showProject(activeProjectIndex);
    }

    function openProject(index) {
      showProject(index);
      lightbox.showModal();
    }

    function renderFilters() {
      filters.replaceChildren();
      const options = categories.map((category) => ({
        name: category,
        value: category,
        icon: CATEGORY_ICONS.get(category) ?? "✧"
      }));

      options.forEach((option) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "filter-button";
        button.setAttribute("aria-pressed", String(activeCategory === option.value));

        const icon = document.createElement("span");
        icon.className = "filter-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = option.icon;

        const label = document.createElement("span");
        label.textContent = option.name;
        button.append(icon, label);
        button.addEventListener("click", () => {
          activeCategory = activeCategory === option.value ? null : option.value;
          renderFilters();
          renderProjects();
        });
        filters.append(button);
      });
    }

    function renderProjects() {
      const groups = activeCategory
        ? [[activeCategory, projects.filter((project) => project.category === activeCategory)]]
        : categories.map((category) => [
          category,
          projects.filter((project) => project.category === category)
        ]);
      summary.textContent = activeCategory
        ? `Showing ${activeCategory.toLocaleLowerCase()} examples`
        : "Browse all portfolio examples, grouped by category";
      currentProjects = groups.flatMap(([, groupProjects]) => groupProjects);
      gallery.replaceChildren();

      groups.forEach(([category, groupProjects], index) => {
        const group = document.createElement("section");
        group.className = "portfolio-group";
        group.setAttribute("aria-labelledby", `portfolio-group-title-${index}`);

        const heading = document.createElement("h3");
        heading.className = "portfolio-group-title";
        heading.id = `portfolio-group-title-${index}`;
        heading.textContent = category;

        const grid = document.createElement("div");
        grid.className = "portfolio-card-grid";
        groupProjects.forEach((project) => {
          const card = document.createElement("figure");
          card.className = "portfolio-card";

          const openButton = document.createElement("button");
          openButton.type = "button";
          openButton.className = "portfolio-image-button";
          const isVideo = Boolean(project.videoUrl);
          if (isVideo) {
            openButton.classList.add("portfolio-video-button");
          }
          openButton.setAttribute(
            "aria-label",
            isVideo ? `Open video preview: ${project.title}` : `View larger image: ${project.title}`
          );

          const image = document.createElement("img");
          image.className = "portfolio-image";
          image.src = project.image;
          image.alt = project.alt;
          image.loading = "lazy";
          image.decoding = "async";
          image.onerror = () => {
            image.onerror = null;
            image.src = "./images/product-placeholder.svg";
          };
          openButton.append(image);
          openButton.addEventListener("click", () => {
            openProject(currentProjects.findIndex(({ id }) => id === project.id));
          });

          const caption = document.createElement("figcaption");
          caption.textContent = project.title;
          card.append(openButton, caption);
          grid.append(card);
        });

        group.append(heading, grid);
        gallery.append(group);
      });
    }

    closeButton.addEventListener("click", () => lightbox.close());
    previousButton.addEventListener("click", () => navigateProject(-1));
    nextButton.addEventListener("click", () => navigateProject(1));
    lightbox.addEventListener("keydown", (event) => {
      if (event.target === lightboxVideo && event.key.startsWith("Arrow")) {
        return;
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        navigateProject(event.key === "ArrowLeft" ? -1 : 1);
      }
    });
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });
    lightbox.addEventListener("close", () => {
      lightboxImage.removeAttribute("src");
      lightboxImage.alt = "";
      lightboxImage.hidden = false;
      lightboxVideo.pause();
      lightboxVideo.hidden = true;
      lightboxVideo.removeAttribute("aria-label");
      lightboxVideo.removeAttribute("poster");
      lightboxVideoSource.removeAttribute("src");
      lightboxVideo.load();
      lightboxCaption.textContent = "";
      activeProjectIndex = -1;
    });

    renderFilters();
    renderProjects();
  } catch (error) {
    console.error("Could not display the Whimsy Wonders Studio portfolio.", error);
    summary.textContent = "The portfolio could not be loaded.";
    gallery.replaceChildren();
    const message = document.createElement("p");
    message.className = "error-message";
    message.textContent = "We couldn’t load the portfolio just now. Please refresh the page.";
    gallery.append(message);
  }
}
