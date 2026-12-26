import { createFlingDropFrames } from './fling.js'
import { drinks, label, next } from './theme.js'

// night, saved() and settle() come from the small script in layout.njk, which runs before anything is drawn.
const $ = (s, el = document) => el.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], still = matchMedia("(prefers-reduced-motion: reduce)");

// The trail
const main = $("main");
function trail() {
  const o = main.getBoundingClientRect();
  const stops = $$("[data-way]").map((e) => { const r = e.getBoundingClientRect(), w = e.dataset.way; return [r.x - o.x + r.width / 2, (w === "under" ? r.bottom + 14 : w === "over" ? r.top - 12 : r.y + r.height / 2) - o.y]; });
  const d = stops.reduce((d, [x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = stops[i - 1], k = (y - b) * .6, bend = Math.abs(x - a) < 40 ? 22 : 0; return `${d}C${a - bend} ${b + k} ${x - bend} ${y - k} ${x} ${y}`; }, "");
  $$(".trail path").forEach((p) => p.setAttribute("d", d));
}
if ($(".trail")) { new ResizeObserver(trail).observe(main); document.fonts.ready.then(trail); }

// The stickers
const dig = $(".dig"), found = $(".found"), stickers = $$(".sticker");
stickers.forEach((s, i) => { s.parentElement.style.setProperty("--i", i); s.addEventListener("click", () => peel(s)); });
function peel(s) {
  if (!still.matches) {
    const r = s.getBoundingClientRect(), f = s.cloneNode(true); f.inert = true; f.setAttribute("aria-hidden", "true");
    Object.assign(f.style, { position: "fixed", zIndex: 9, margin: 0, animation: "none", left: `${r.x}px`, top: `${r.y}px`, width: `${r.width}px`, pointerEvents: "none" });
    document.body.append(f);
    f.animate(createFlingDropFrames(r, { width: innerWidth, height: innerHeight }), { duration: 750, easing: "cubic-bezier(.3, .1, .6, 1)" }).onfinish = () => f.remove();
  }
  const hadFocus = document.activeElement === s; s.style.visibility = "hidden";
  const next = stickers.find((o) => o.style.visibility !== "hidden");
  if (next) { if (hadFocus) next.focus({ preventScroll: true }); return; }
  dig.classList.add("done"); found.hidden = false; $("[tabindex]", found).focus({ preventScroll: true });
}
$(".again")?.addEventListener("click", () => { found.hidden = true; dig.classList.remove("done"); stickers.forEach((s) => { s.style.visibility = ""; }); stickers[0].focus({ preventScroll: true }); });

// The drinks.
const root = document.documentElement, button = $(".theme"), order = $(".order"), spill = $(".spill");
function serve(now) {
  const [drink, name, what] = drinks[now];
  $$(".theme svg").forEach((s) => s.classList.toggle("now", s.classList.contains(drink)));
  order.textContent = `${name}: ${what}`;
  button.setAttribute("aria-label", label(now, night.matches));
}
const current = () => ({ dark: "dark", light: "light" })[saved()] ?? "auto";
serve(current()); night.addEventListener("change", () => serve(current()));
let busy = false, hush;
button.addEventListener("click", async () => {
  if (busy) return;
  const to = next(current(), night.matches), pour = () => { try { to === "auto" ? localStorage.removeItem("theme") : localStorage.setItem("theme", to); } catch {} settle(); };
  serve(to); order.classList.add("fresh"); clearTimeout(hush); hush = setTimeout(() => order.classList.remove("fresh"), 3500);
  if (still.matches || !document.startViewTransition) { pour(); return serve(to); }
  busy = true;
  try {
    const b = button.getBoundingClientRect(), x = b.x + b.width * .2, y = b.y + b.height * .7;
    await button.animate([{ rotate: "0deg" }, { rotate: "12deg", offset: .3 }, { rotate: "-100deg" }], { duration: 420, easing: "ease-in", fill: "forwards" }).finished;
    const t = document.startViewTransition(() => { button.getAnimations().forEach((a) => a.cancel()); pour(); spill.className = `spill ${drinks[to][0]}`; root.classList.add("spilling"); root.style.viewTransitionName = "fresh"; });
    await t.ready;
    const [edge, body] = puddle(x, y), options = { duration: 1700, fill: "both" };
    root.animate({ clipPath: edge }, { ...options, pseudoElement: "::view-transition-new(spill)" });
    await root.animate({ clipPath: body }, { ...options, pseudoElement: "::view-transition-new(fresh)" }).finished;
    t.skipTransition();
  } finally { root.classList.remove("spilling"); root.style.viewTransitionName = ""; busy = false; }
});
// A puddle that spreads from (x, y): the same outline at every step, so the browser can glide from one to the next. The second one follows a little behind.
function puddle(x, y) {
  const W = innerWidth, H = innerHeight, far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)), N = 60, STEPS = 24, TAU = Math.PI * 2, r = Math.random;
  const waves = [3, 5, 8, 13].map((n, i) => [n, r() * TAU, [.13, .1, .08, .05][i]]), wave = (a) => waves.reduce((s, [n, p, h]) => s + h * Math.sin(n * a + p), 0);
  const drops = Array.from({ length: 26 }, () => { const px = r() * W, py = r() * H; return { px, py, size: 5 + r() ** 2 * 30, at: Math.hypot(px - x, py - y) - 90 - r() * 200 }; });
  const ring = (cx, cy, n, radius) => { const p = Array.from({ length: n }, (_, i) => { const a = i / n * TAU, q = radius(a, i); return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; }), at = (i) => p[(i + n) % n], f = (v) => v.toFixed(1); return `M${p[0].map(f)}` + p.map((_, i) => { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; return `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]].map(f)}`; }).join("") + "Z"; };
  const make = (lead) => Array.from({ length: STEPS + 1 }, (_, k) => {
    const t = k / STEPS, reach = far * 1.75 * t ** 1.5;
    return `path("${ring(x, y, N, (a) => Math.max(0, reach * (1 + wave(a)) + lead * Math.min(1, t * 6) * (1 + 1.6 * wave(a * 1 + 2)) - (lead ? 0 : 1)))}${(lead ? drops : []).map((d) => { const s = Math.min(1, Math.max(0, (reach - d.at + 60) / 90)) * (d.size + 7); return ring(d.px, d.py, 8, () => s); }).join("")}")`;
  });
  return [make(60), make(0)];
}
