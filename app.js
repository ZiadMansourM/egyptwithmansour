(function () {
  const reviews = (window.REVIEWS || []).slice();
  const list = document.getElementById("reviews");
  const empty = document.getElementById("empty");
  const q = document.getElementById("q");
  let filter = "all";

  document.querySelectorAll("[data-count]").forEach(el => (el.textContent = reviews.length));
  const year = new Date().getFullYear();
  document.querySelectorAll("[data-years-since]").forEach(el => (el.textContent = year - Number(el.dataset.yearsSince)));

  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NAME = /\b(Mr\.? )?(M[ao]n?s(?:ou|o|u)r(?: (?:H\.?|Mohamed|Hassanin))?)\b/gi;
  const mark = s => esc(s).replace(NAME, "<mark>$&</mark>");

  function card(r) {
    const short = r.excerpt && r.excerpt.length < r.text.length;
    const el = document.createElement("article");
    el.className = "review" + (r.featured ? " featured" : "");
    el.innerHTML = `
      <h3>${esc(r.title)}</h3>
      <p class="body">${mark(short ? r.excerpt : r.text)}</p>
      ${short ? `<button class="more" type="button">Read full story</button>` : ""}
      ${r.note ? `<p class="note">${esc(r.note)}</p>` : ""}
      <footer>
        <span><strong>${esc(r.author)}</strong>${r.from ? " · " + esc(r.from) : ""}</span>
        <span>${esc(r.visited)}${r.type ? " · " + esc(r.type) : ""}</span>
      </footer>`;
    if (short) {
      const btn = el.querySelector(".more");
      const body = el.querySelector(".body");
      let open = false;
      btn.addEventListener("click", () => {
        open = !open;
        body.innerHTML = mark(open ? r.text : r.excerpt);
        btn.textContent = open ? "Show less" : "Read full story";
      });
    }
    return el;
  }

  function render() {
    const term = q.value.trim().toLowerCase();
    const shown = reviews.filter(r =>
      (filter === "all" || r.type === filter) &&
      (!term || [r.title, r.text, r.author, r.from].join(" ").toLowerCase().includes(term))
    );
    list.replaceChildren(...shown.map(card));
    empty.hidden = shown.length > 0;
  }

  document.querySelectorAll(".chip").forEach(chip =>
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach(c => c.classList.toggle("is-on", c === chip));
      filter = chip.dataset.filter;
      render();
    })
  );
  q.addEventListener("input", render);
  render();
})();

// Gallery lightbox
(function () {
  const box = document.querySelector(".lightbox");
  if (!box) return;
  const img = box.querySelector("img"), cap = box.querySelector("p");
  document.querySelectorAll(".gallery figure").forEach(fig =>
    fig.addEventListener("click", () => {
      const src = fig.querySelector("img");
      img.src = src.src; img.alt = src.alt;
      cap.textContent = fig.querySelector("figcaption")?.textContent || "";
      box.hidden = false;
    })
  );
  const close = () => (box.hidden = true);
  box.addEventListener("click", e => { if (e.target !== img) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
})();

// Highlighted stories
(function () {
  const list = document.getElementById("highlight-list");
  if (!list || !window.HIGHLIGHTS) return;
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NAME = /\b(Mr\.? )?(M[ao]n?s(?:ou|o|u)r(?: (?:H\.?|Mohamed|Hassanin))?)\b/gi;
  const byAuthor = Object.fromEntries((window.REVIEWS || []).map(r => [r.author, r]));
  list.replaceChildren(); // drop the static copy written by scripts/prerender.mjs

  window.HIGHLIGHTS.forEach((h, i) => {
    const r = byAuthor[h.author];
    if (!r) return;
    const row = document.createElement("article");
    row.className = "hl";
    row.innerHTML = `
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
        <p class="body">${esc(r.text).replace(NAME, "<mark>$&</mark>")}</p>
        <button class="more" type="button">Read the whole review</button>
        ${r.note ? `<p class="note">${esc(r.note)}</p>` : ""}
        <footer><strong>${esc(r.author)}</strong>${r.from ? " · " + esc(r.from) : ""} · ${esc(r.written)}</footer>
      </div>`;
    const box = row.querySelector(".hl-full"), body = box.querySelector(".body"), btn = box.querySelector(".more");
    requestAnimationFrame(() => { if (body.scrollHeight <= body.clientHeight + 4) { btn.remove(); body.style.maxHeight = "none"; body.classList.add("fits"); } });
    btn.addEventListener("click", () => { const open = box.classList.toggle("open"); btn.textContent = open ? "Show less" : "Read the whole review"; });
    list.appendChild(row);
  });
})();
