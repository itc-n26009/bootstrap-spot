const themeKey = "uyuni-theme";
let theme = "light";

try {
  theme = localStorage.getItem(themeKey) === "dark" ? "dark" : "light";
} catch {
  // ストレージを使えない環境でも、表示中のページでは切り替えられる。
}

const themeButtons = document.querySelectorAll("[data-theme-toggle]");

function applyTheme() {
  const isDark = theme === "dark";
  document.documentElement.dataset.bsTheme = theme;

  for (const button of themeButtons) {
    button.setAttribute("aria-pressed", String(isDark));
    button.querySelector("i").className = isDark ? "bi bi-sun" : "bi bi-moon-stars";
  }
}

applyTheme();

for (const button of themeButtons) {
  button.addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    applyTheme();
    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      // 表示中の選択はそのまま使える。
    }
  });
}

const photoModal = document.querySelector("#photoModal");

photoModal?.addEventListener("show.bs.modal", (event) => {
  const trigger = event.relatedTarget;
  const image = trigger.querySelector("img");
  const caption = trigger.nextElementSibling;
  const enlarged = photoModal.querySelector(".modal-photo");

  enlarged.src = image.src;
  enlarged.alt = image.alt;
  enlarged.hidden = false;
  photoModal.querySelector("#photoTitle").textContent = caption.firstElementChild.textContent;
  photoModal.querySelector(".photo-caption").textContent = caption.lastElementChild.textContent;
});

const form = document.querySelector("#contactForm");

if (form && window.bootstrap) {
  const submit = form.querySelector('button[type="submit"]');
  const confirmDialog = document.querySelector("#confirmModal");
  const confirmModal = bootstrap.Modal.getOrCreateInstance(confirmDialog);

  submit.disabled = false;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    confirmModal.show(submit);
  });

  confirmDialog.addEventListener("hidden.bs.modal", () => submit.focus());

  document.querySelector("#confirmSubmit").addEventListener("click", () => {
    form.reset();
    window.location.assign(form.action);
  });
}

const nav = document.querySelector("#siteNav");
const header = nav?.closest("header");

if (nav && window.bootstrap) {
  const collapse = bootstrap.Collapse.getOrCreateInstance(nav, { toggle: false });
  const spy = new bootstrap.ScrollSpy(document.body, {
    target: nav,
    rootMargin: "-18% 0px -48%",
    threshold: [0]
  });
  const navLinks = [...nav.querySelectorAll(".nav-link")];
  let destination;

  document.body.addEventListener("activate.bs.scrollspy", (event) => {
    for (const link of navLinks) {
      if (link === event.relatedTarget) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  });

  for (const link of navLinks) {
    link.addEventListener("click", (event) => {
      if (!nav.classList.contains("show") || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      destination = document.querySelector(link.hash);
      collapse.hide();
    });
  }

  nav.addEventListener("hidden.bs.collapse", () => {
    if (!destination) return;
    history.pushState(null, "", "#" + destination.id);
    destination.setAttribute("tabindex", "-1");
    destination.focus({ preventScroll: true });
    destination.scrollIntoView();
    destination = null;
  });

  window.addEventListener("pageshow", () => spy.refresh());
}

if (header) {
  let frame = 0;
  const updateProgress = () => {
    frame = 0;
    const root = document.documentElement;
    const distance = root.scrollHeight - root.clientHeight;
    const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
    header.style.setProperty("--reading-progress", progress);
  };
  const queueProgressUpdate = () => {
    if (!frame) frame = requestAnimationFrame(updateProgress);
  };
  window.addEventListener("scroll", queueProgressUpdate, { passive: true });
  window.addEventListener("resize", queueProgressUpdate);
  window.addEventListener("load", queueProgressUpdate);
  if ("ResizeObserver" in window) new ResizeObserver(queueProgressUpdate).observe(document.body);
  updateProgress();
}

const carousel = document.querySelector("#photos");
if (carousel && window.bootstrap) bootstrap.Carousel.getOrCreateInstance(carousel);
carousel?.addEventListener("slid.bs.carousel", (event) => {
  const count = carousel.querySelectorAll(".carousel-item").length;
  carousel.querySelector(".gallery-count").textContent = `${event.to + 1} / ${count}`;
});

if ("IntersectionObserver" in window) {
  const elements = document.querySelectorAll(
    ".section-title, #about .text-body-secondary, .intro-photo, .feature-card, " +
    "#location .table, #location .ratio, #movie .ratio, #contact-note, .contact-card"
  );
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -4% 0px" });

  elements.forEach((element) => {
    if (element.getBoundingClientRect().top < window.innerHeight) return;
    element.classList.add("reveal");
    if (element.matches(".section-title, img")) element.style.setProperty("--reveal-shift", "0px");
    if (element.matches(".feature-card")) {
      const column = element.parentElement;
      const index = [...column.parentElement.children].indexOf(column);
      element.style.setProperty("--reveal-delay", `${index * 75}ms`);
    }
    revealObserver.observe(element);
  });
}
