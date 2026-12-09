// Shared interactions: theme, navigation, reveal effects, filters, drag-scroll.
(() => {
  const root = document.documentElement;
  const storedTheme = localStorage.getItem("ab-portfolio-theme");
  if (storedTheme === "dark" || storedTheme === "light") root.dataset.theme = storedTheme;
  else root.dataset.theme = "light";

  function updateThemeButton() {
    const dark = root.dataset.theme === "dark";
    document.querySelectorAll(".theme-toggle").forEach(btn => {
      const label = btn.querySelector(".theme-label");
      const icon = btn.querySelector(".theme-icon");
      if (label) label.textContent = dark ? "Light mode" : "Dark mode";
      if (icon) icon.textContent = dark ? "☼" : "◐";
      btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    });
  }
  document.querySelectorAll(".theme-toggle").forEach(btn => btn.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("ab-portfolio-theme", root.dataset.theme);
    updateThemeButton();
  }));
  updateThemeButton();

  const page = document.body.dataset.page;
  document.querySelectorAll("[data-nav]").forEach(link => {
    if (link.dataset.nav === page) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  document.querySelectorAll(".year").forEach(el => el.textContent = new Date().getFullYear());

  const backTop = document.querySelector(".back-top");
  const header = document.querySelector(".site-header");
  const onScroll = () => {
    if (backTop) backTop.classList.toggle("visible", window.scrollY > 450);
    if (header) header.classList.toggle("scrolled", window.scrollY > 30);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (backTop) backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    revealItems.forEach(el => observer.observe(el));
  } else revealItems.forEach(el => el.classList.add("is-visible"));

  const filterButtons = document.querySelectorAll(".filter-button");
  const tiles = document.querySelectorAll(".project-tile");
  const empty = document.querySelector(".empty-filter");
  filterButtons.forEach(button => button.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.toggle("active", b === button));
    const filter = button.dataset.filter;
    let shown = 0;
    tiles.forEach(tile => {
      const match = filter === "all" || tile.dataset.category === filter;
      tile.hidden = !match;
      if (match) shown++;
    });
    if (empty) empty.hidden = shown !== 0;
  }));

  // Drag-to-scroll on featured projects; touch scrolling remains native.
  const track = document.querySelector(".project-track-wrap");
  if (track) {
    let down = false, startX = 0, scrollLeft = 0, dragged = false;
    track.addEventListener("mousedown", e => { down = true; dragged = false; startX = e.pageX - track.offsetLeft; scrollLeft = track.scrollLeft; track.style.cursor = "grabbing"; });
    window.addEventListener("mouseup", () => { down = false; track.style.cursor = "grab"; });
    track.addEventListener("mouseleave", () => { down = false; track.style.cursor = "grab"; });
    track.addEventListener("mousemove", e => {
      if (!down) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      const distance = (x - startX) * 1.2;
      if (Math.abs(distance) > 4) dragged = true;
      track.scrollLeft = scrollLeft - distance;
    });
    track.addEventListener("click", e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
  }

  // Project detail template: title/image/category are easy to replace here.
  if (location.pathname.endsWith("project.html")) {
    const params = new URLSearchParams(location.search);
    const id = params.get("id") || "project-1";
    const n = id.match(/\d+/)?.[0] || "1";
    const title = document.getElementById("projectTitle");
    const number = document.getElementById("projectNumber");
    const image = document.getElementById("projectImage");
    const category = document.getElementById("projectCategory");
    if (number) number.textContent = String(n).padStart(2, "0");
    if (image) image.src = `assets/images/project-${n}-placeholder.jpg`;
    const categories = { "1":"CAD Design & 3D Modeling", "2":"CNC Programming", "3":"Technical Drawing", "4":"Engineering Activities", "5":"CAD Design & 3D Modeling", "6":"Technical Drawing" };
    if (category) category.textContent = categories[n] || "(Choose a project category)";
    if (title) title.innerHTML = "(Provide project name)<span class=\"accent-text\">.</span>";
    document.title = `Project ${n} | Adrian Ballesteros`;
  }

  document.querySelectorAll("[data-placeholder-link]").forEach(link => link.addEventListener("click", e => {
    if (link.getAttribute("href") === "#") { e.preventDefault(); alert("Replace this placeholder with your actual profile URL."); }
  }));
})();
