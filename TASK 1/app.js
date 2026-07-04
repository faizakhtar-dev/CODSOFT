document.getElementById("year").textContent = new Date().getFullYear();

// Scroll-tracked spine: fill height + active dot
const sections = ["home", "about", "skills", "projects", "resume", "contact"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);
const dots = Array.from(document.querySelectorAll(".spine-dot"));
const fill = document.getElementById("spineFill");

function onScroll() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  if (fill) fill.style.height = pct + "%";

  let activeIndex = 0;
  sections.forEach((sec, i) => {
    const rect = sec.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.4) activeIndex = i;
  });
  dots.forEach((d, i) => d.classList.toggle("active", i === activeIndex));
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
