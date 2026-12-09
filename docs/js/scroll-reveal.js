const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const observer = !prefersReducedMotion && "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" })
  : null;

export function observeScrollReveal(elements) {
  elements.forEach((element) => {
    element.classList.add("scroll-reveal");
    if (observer) {
      observer.observe(element);
    } else {
      element.classList.add("is-visible");
    }
  });
}
