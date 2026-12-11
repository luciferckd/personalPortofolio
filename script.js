const filters = document.querySelector("[data-filters]");
const filterButtons = Array.from(filters.querySelectorAll("[data-filter]"));
const projects = document.querySelectorAll(".project[data-category]");
const filterStatus = document.querySelector("[data-filter-status]");

filters.hidden = false;

filters.addEventListener("click", (event) => {
  const selected = event.target.closest("[data-filter]");
  if (!selected || selected.getAttribute("aria-pressed") === "true") return;

  const category = selected.dataset.filter;
  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", String(button === selected));
  }

  let visibleCount = 0;
  for (const project of projects) {
    const show = category === "all" || project.dataset.category === category;
    project.hidden = !show;
    visibleCount += Number(show);
  }

  filterStatus.textContent = visibleCount === 1
    ? "Showing 1 project."
    : `Showing ${visibleCount} projects.`;
});

const emailLink = document.querySelector("#email-link");
const copyButton = document.querySelector("[data-copy-email]");
const copyStatus = document.querySelector("[data-copy-status]");

if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    const address = emailLink.getAttribute("href").slice("mailto:".length);
    try {
      await navigator.clipboard.writeText(address);
      copyStatus.textContent = "Email address copied.";
    } catch {
      copyStatus.textContent = address;
    }
  });
}

const profile = document.querySelector(".profile");
const avatar = profile.querySelector(".profile-avatar");
const avatarExpressions = Array.from(avatar.querySelectorAll(".avatar-expression"));
const radarToggle = document.querySelector("[data-radar-toggle]");
const toolkit = document.querySelector(".tech-strip");
const motionPreference = window.matchMedia("(prefers-reduced-motion: no-preference)");
const profileMotion = window.matchMedia("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)");

profile.setAttribute("data-radar-motion", "");
radarToggle.hidden = !motionPreference.matches;

const toolkitList = toolkit.querySelector(".toolkit-list");
const repeatedToolkit = toolkitList.cloneNode(true);
repeatedToolkit.setAttribute("aria-hidden", "true");
toolkitList.after(repeatedToolkit);
toolkit.setAttribute("data-toolkit-motion", "");

let activeExpression;

function reactToRadarPing(event) {
  if (event.animationName !== "radar-ping") return;

  const loadedExpressions = avatarExpressions.filter((image) => image.complete && image.naturalWidth > 0);
  if (!loadedExpressions.length) return;

  const nextIndex = (loadedExpressions.indexOf(activeExpression) + 1) % loadedExpressions.length;
  activeExpression?.classList.remove("is-current");
  activeExpression = loadedExpressions[nextIndex];
  activeExpression.classList.add("is-current");
  profile.setAttribute("data-expression-ready", "");
}

profile.addEventListener("animationstart", reactToRadarPing);
profile.addEventListener("animationiteration", reactToRadarPing);

motionPreference.addEventListener("change", (event) => {
  radarToggle.hidden = !event.matches;
});

radarToggle.addEventListener("click", () => {
  const paused = profile.toggleAttribute("data-radar-paused");
  radarToggle.setAttribute("aria-label", paused ? "Resume radar animation" : "Pause radar animation");
});

profile.addEventListener("pointermove", (event) => {
  if (!profileMotion.matches || event.pointerType === "touch") return;

  const bounds = profile.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  profile.style.setProperty("--profile-shift-x", `${x * 24}px`);
  profile.style.setProperty("--profile-shift-y", `${y * 20}px`);
});

profile.addEventListener("pointerleave", () => {
  profile.style.removeProperty("--profile-shift-x");
  profile.style.removeProperty("--profile-shift-y");
});

if ("IntersectionObserver" in window && motionPreference.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.classList.add("is-revealing");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });

  for (const element of document.querySelectorAll("[data-reveal]")) {
    observer.observe(element);
  }
}
