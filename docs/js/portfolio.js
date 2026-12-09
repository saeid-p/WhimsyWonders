import { observeScrollReveal } from "./scroll-reveal.js";

const PORTFOLIO_URL = "./portfolio.json";
const CATEGORY_ICONS = new Map([
  ["Wood Art & Wall Decor", "▧"],
  ["Photo Keepsakes", "▧"],
  ["Cultural & Faith Art", "✧"],
  ["Halloween & Seasonal", "☼"],
  ["Personalized Name Signs", "✎"],
  ["Custom Merchandise", "◇"]
]);
const cardVideoObserver = typeof IntersectionObserver === "undefined"
  ? null
  : new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        entry.target.pause();
      }
    });
  }, { threshold: 0.15 });

function groupSimilarProjects(projects) {
  const groupedProjects = new Map();
  projects.forEach((project, index) => {
    const key = project.groupId
      ? `${project.category}\u0000${project.groupId}`
      : `project\u0000${index}`;
    const group = groupedProjects.get(key);
    if (group) {
      group.items.push(project);
    } else {
      groupedProjects.set(key, {
        category: project.category,
        title: project.title,
        items: [project]
      });
    }
  });
  return [...groupedProjects.values()];
}

export async function initializePortfolio() {
  const filters = document.querySelector("#portfolio-filters");
  const summary = document.querySelector("#portfolio-summary");
  const gallery = document.querySelector("#portfolio-grid");
  const lightbox = document.querySelector("#portfolio-lightbox");
  const lightboxImage = lightbox.querySelector(".portfolio-lightbox-image");
  const lightboxVideo = lightbox.querySelector(".portfolio-lightbox-video");
  const lightboxVideoSource = lightboxVideo.querySelector("source");
  const lightboxVideoStatus = lightbox.querySelector(".portfolio-lightbox-video-status");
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
      if (project.videoUrls !== undefined &&
        (!Array.isArray(project.videoUrls) ||
          project.videoUrls.length === 0 ||
          project.videoUrls.some((url) => typeof url !== "string" || !url.startsWith("./images/")))) {
        throw new TypeError(`Portfolio project "${project.id}" must use a non-empty array of local video paths.`);
      }
    });

    const similarProjects = groupSimilarProjects(projects);
    const categories = [...new Set(similarProjects.map(({ category }) => category))];
    let activeCategory = null;
    let currentProjects = [];
    let activeProjectIndex = -1;

    function showProject(index) {
      const project = currentProjects[index];
      activeProjectIndex = index;
      lightboxCaption.textContent = project.title;
      lightboxVideoStatus.hidden = true;
      lightboxVideoStatus.textContent = "";
      lightboxVideo.pause();

      if (project.videoUrls?.length) {
        lightboxImage.hidden = true;
        lightboxVideo.hidden = false;
        lightboxVideo.setAttribute("aria-label", `Play video: ${project.title}`);
        lightboxVideo.poster = project.image;
        lightboxVideoSource.src = project.videoUrls[0];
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
      return project;
    }

    function startProjectVideo(index, project) {
      const playRequest = lightboxVideo.play();
      if (playRequest) {
        void playRequest.catch((error) => {
          if (error.name === "AbortError" ||
            activeProjectIndex !== index ||
            lightboxVideoSource.getAttribute("src") !== project.videoUrls[0]) {
            return;
          }
          lightboxVideoStatus.textContent = "The video could not start. Use the player controls to try again.";
          lightboxVideoStatus.hidden = false;
          console.error(`Could not play portfolio video "${project.id}".`, error);
        });
      }
    }

    function navigateProject(direction) {
      const nextIndex = (activeProjectIndex + direction + currentProjects.length) % currentProjects.length;
      const project = showProject(nextIndex);
      if (project.videoUrls?.length) {
        startProjectVideo(nextIndex, project);
      }
    }

    function openProject(index) {
      const project = showProject(index);
      lightbox.showModal();
      if (project.videoUrls?.length) {
        startProjectVideo(index, project);
      }
    }

    function createVideoCarousel(project) {
      const videoUrls = project.videoUrls;
      const carousel = document.createElement("div");
      carousel.className = "portfolio-video-carousel";

      const video = document.createElement("video");
      video.className = "portfolio-card-video";
      video.controls = true;
      video.playsInline = true;
      video.preload = "none";
      video.poster = project.image;
      const source = document.createElement("source");
      source.src = videoUrls[0];
      source.type = "video/mp4";
      video.append(source);

      let activeVideoIndex = 0;
      video.setAttribute("aria-label", `${project.title}, video 1 of ${videoUrls.length}`);
      const counter = document.createElement("span");
      counter.className = "portfolio-slide-counter";
      counter.setAttribute("aria-live", "polite");
      counter.textContent = `Video 1 of ${videoUrls.length}`;

      function selectVideo(index) {
        video.pause();
        activeVideoIndex = (index + videoUrls.length) % videoUrls.length;
        source.src = videoUrls[activeVideoIndex];
        video.setAttribute("aria-label", `${project.title}, video ${activeVideoIndex + 1} of ${videoUrls.length}`);
        counter.textContent = `Video ${activeVideoIndex + 1} of ${videoUrls.length}`;
        video.load();
      }

      const previousButton = document.createElement("button");
      previousButton.type = "button";
      previousButton.className = "portfolio-carousel-button portfolio-carousel-previous";
      previousButton.setAttribute("aria-label", `Previous video for ${project.title}`);
      previousButton.textContent = "‹";
      previousButton.addEventListener("click", () => selectVideo(activeVideoIndex - 1));

      const nextButton = document.createElement("button");
      nextButton.type = "button";
      nextButton.className = "portfolio-carousel-button portfolio-carousel-next";
      nextButton.setAttribute("aria-label", `Next video for ${project.title}`);
      nextButton.textContent = "›";
      nextButton.addEventListener("click", () => selectVideo(activeVideoIndex + 1));

      carousel.append(video, previousButton, counter, nextButton);
      return carousel;
    }

    function createImageCarousel(productGroup) {
      const slides = productGroup.items;
      const carousel = document.createElement("div");
      carousel.className = "portfolio-image-carousel";

      const imageButton = document.createElement("button");
      imageButton.type = "button";
      imageButton.className = "portfolio-image-button";

      const image = document.createElement("img");
      image.className = "portfolio-image";
      image.loading = "lazy";
      image.decoding = "async";
      imageButton.append(image);

      let activeSlide = 0;
      const counter = document.createElement("span");
      counter.className = "portfolio-slide-counter";
      counter.setAttribute("aria-live", "polite");

      function selectSlide(index) {
        activeSlide = (index + slides.length) % slides.length;
        const project = slides[activeSlide];
        image.src = project.image;
        image.alt = project.alt;
        image.onerror = () => {
          image.onerror = null;
          image.src = "./images/product-placeholder.svg";
        };
        const hasVideo = Boolean(project.videoUrls?.length);
        imageButton.classList.toggle("portfolio-video-button", hasVideo);
        imageButton.setAttribute(
          "aria-label",
          hasVideo ? `Open video preview: ${project.title}` : `View larger image: ${project.title}`
        );
        counter.textContent = `${activeSlide + 1} / ${slides.length}`;
      }

      imageButton.addEventListener("click", () => {
        const project = slides[activeSlide];
        openProject(currentProjects.findIndex(({ id }) => id === project.id));
      });

      const previousButton = document.createElement("button");
      previousButton.type = "button";
      previousButton.className = "portfolio-carousel-button portfolio-carousel-previous";
      previousButton.setAttribute("aria-label", `Previous ${productGroup.title} image`);
      previousButton.textContent = "‹";
      previousButton.addEventListener("click", () => selectSlide(activeSlide - 1));

      const nextButton = document.createElement("button");
      nextButton.type = "button";
      nextButton.className = "portfolio-carousel-button portfolio-carousel-next";
      nextButton.setAttribute("aria-label", `Next ${productGroup.title} image`);
      nextButton.textContent = "›";
      nextButton.addEventListener("click", () => selectSlide(activeSlide + 1));

      selectSlide(activeSlide);
      carousel.append(imageButton, previousButton, counter, nextButton);
      return carousel;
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
        ? [[activeCategory, similarProjects.filter((project) => project.category === activeCategory)]]
        : categories.map((category) => [
          category,
          similarProjects.filter((project) => project.category === category)
        ]);
      summary.textContent = activeCategory
        ? `Showing ${activeCategory.toLocaleLowerCase()} examples`
        : "Browse all portfolio examples, grouped by category";
      currentProjects = groups.flatMap(([, groupProjects]) => groupProjects.flatMap(({ items }) => items));
      gallery.querySelectorAll(".portfolio-card-video").forEach((video) => {
        video.pause();
        cardVideoObserver?.unobserve(video);
      });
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
        groupProjects.forEach((productGroup) => {
          const card = document.createElement("figure");
          card.className = "portfolio-card";
          const project = productGroup.items[0];
          const videoUrls = project.videoUrls ?? [];
          const isVideo = videoUrls.length > 0;
          const caption = document.createElement("figcaption");
          const title = document.createElement("span");
          title.textContent = project.title;
          caption.append(title);

          if (productGroup.items.length > 1) {
            card.append(createImageCarousel(productGroup), caption);
          } else if (videoUrls.length > 1) {
            const openViewerButton = document.createElement("button");
            openViewerButton.type = "button";
            openViewerButton.className = "portfolio-card-viewer-button";
            openViewerButton.textContent = "Open in viewer";
            openViewerButton.setAttribute("aria-label", `Open ${project.title} in the viewer`);
            const projectIndex = currentProjects.findIndex(({ id }) => id === project.id);
            openViewerButton.addEventListener("click", () => openProject(projectIndex));
            caption.append(openViewerButton);
            card.append(createVideoCarousel(project), caption);
          } else {
            const openButton = document.createElement("button");
            openButton.type = "button";
            openButton.className = "portfolio-image-button";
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
            const projectIndex = currentProjects.findIndex(({ id }) => id === project.id);
            openButton.addEventListener("click", () => openProject(projectIndex));
            card.append(openButton, caption);
          }
          grid.append(card);
        });

        group.append(heading, grid);
        gallery.append(group);
        group.querySelectorAll(".portfolio-card-video").forEach((video) => {
          cardVideoObserver?.observe(video);
        });
        observeScrollReveal([group]);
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
      lightboxVideoStatus.hidden = true;
      lightboxVideoStatus.textContent = "";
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
