/**
 * Scroll-spy for the section rail.
 *
 * Progressive enhancement only. Every rail entry is a real anchor, so
 * navigation works with this file absent or blocked. All this adds is the
 * highlight showing which section you are currently reading.
 */

/**
 * Choose which section should be marked current.
 * @param {{id: string, ratio: number, top: number}[]} entries
 * @returns {string|null}
 */
export function pickCurrent(entries) {
  const visible = entries.filter((e) => e.ratio > 0);
  if (visible.length === 0) return null;
  visible.sort((a, b) => b.ratio - a.ratio || Math.abs(a.top) - Math.abs(b.top));
  return visible[0].id;
}

function start() {
  const links = [...document.querySelectorAll(".rail__link")];
  if (links.length === 0 || !("IntersectionObserver" in window)) return;

  const sections = links
    .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean);

  const state = new Map();

  const observer = new IntersectionObserver(
    (records) => {
      for (const r of records) {
        state.set(r.target.id, {
          id: r.target.id,
          ratio: r.intersectionRatio,
          top: r.boundingClientRect.top,
        });
      }
      const current = pickCurrent([...state.values()]);
      for (const link of links) {
        const isCurrent = link.getAttribute("href") === `#${current}`;
        link.classList.toggle("rail__link--current", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
    },
    { threshold: [0, 0.15, 0.35, 0.6, 0.85, 1] },
  );

  for (const section of sections) observer.observe(section);
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
