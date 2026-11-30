// Writes the guest stories and reviews into index.html as static HTML, so that
// search engines and AI crawlers that don't run JavaScript can read them.
// app.js re-renders the same markup on load, so what visitors see is unchanged.
// Run after editing data/reviews.js or data/highlights.js:  node scripts/prerender.mjs
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["data/reviews.js", "data/highlights.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx);
const { REVIEWS, HIGHLIGHTS } = ctx.window;

const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const NAME = /\b(Mr\.? )?(M[ao]n?s(?:ou|o|u)r(?: (?:H\.?|Mohamed|Hassanin))?)\b/gi;
const mark = s => esc(s).replace(NAME, "<mark>$&</mark>");

// Mirrors card() in app.js (without the expand button, which needs JS).
const review = r => {
  const short = r.excerpt && r.excerpt.length < r.text.length;
  return `<article class="review${r.featured ? " featured" : ""}">
      <h3>${esc(r.title)}</h3>
      <p class="body">${mark(short ? r.excerpt : r.text)}</p>
      ${r.note ? `<p class="note">${esc(r.note)}</p>` : ""}
      <footer>
        <span><strong>${esc(r.author)}</strong>${r.from ? " · " + esc(r.from) : ""}</span>
        <span>${esc(r.visited)}${r.type ? " · " + esc(r.type) : ""}</span>
      </footer></article>`;
};

const byAuthor = Object.fromEntries(REVIEWS.map(r => [r.author, r]));
// Mirrors the highlights renderer in app.js.
const highlight = (h, i) => {
  const r = byAuthor[h.author];
  if (!r) return "";
  return `<article class="hl">
      <div class="hl-story">
        <span class="hl-num">${String(i + 1).padStart(2, "0")}</span>
        <h3>${esc(h.headline)}</h3>
        <p class="hl-place">${esc(h.place)}</p>
        <p class="hl-summary">${esc(h.summary)}</p>
        <blockquote class="hl-quote">“${esc(h.quote)}”<cite>${esc(r.author)}${r.from ? ", " + esc(r.from) : ""}</cite></blockquote>
      </div>
      <div class="hl-full">
        <p class="hl-full-label">The full review</p>
        <h4 class="hl-title">${esc(r.title)}</h4>
        <p class="body">${mark(r.text)}</p>
        ${r.note ? `<p class="note">${esc(r.note)}</p>` : ""}
        <footer><strong>${esc(r.author)}</strong>${r.from ? " · " + esc(r.from) : ""} · ${esc(r.written)}</footer>
      </div></article>`;
};

const file = path.join(root, "index.html");
let html = fs.readFileSync(file, "utf8");
const fill = (id, inner) => {
  const re = new RegExp(`(<div id="${id}"[^>]*>)[\\s\\S]*?(</div><!-- /${id} -->)`);
  if (!re.test(html)) throw new Error(`marker for #${id} not found`);
  html = html.replace(re, (_, a, b) => `${a}\n${inner}\n${b}`);
};
fill("highlight-list", HIGHLIGHTS.map(highlight).join("\n"));
fill("reviews", REVIEWS.map(review).join("\n"));
fs.writeFileSync(file, html);
console.log(`prerendered ${HIGHLIGHTS.length} highlights and ${REVIEWS.length} reviews`);
