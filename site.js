const SITE = {
  name: "Global News Desk",
  tagline: "International reporting and regional analysis",
  email: "huzaimak545@gmail.com",
  cats: ["Economy","Politics","Climate","World","Asia-Pacific"]
};
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt = d => new Date(d + "T00:00:00").toLocaleDateString("en-GB", {day:"numeric", month:"long", year:"numeric"});
const params = new URLSearchParams(location.search);

function chrome() {
  const cur = params.get("cat");
  const page = location.pathname.split("/").pop();
  const hdr = document.getElementById("hdr");
  if (hdr) hdr.innerHTML =
    `<div class="top"><div class="wrap">${fmt(new Date().toISOString().slice(0,10))}</div></div>
     <header class="main"><div class="wrap"><a class="brand" href="index.html">${SITE.name}</a>
     <p class="tag">${SITE.tagline}</p>
     <nav aria-label="Sections"><a href="index.html" ${!cur && (page==="index.html"||page==="")?'aria-current="page"':""}>Home</a>
     ${SITE.cats.map(c => `<a href="index.html?cat=${encodeURIComponent(c)}" ${cur===c?'aria-current="page"':""}>${c}</a>`).join("")}</nav></div></header>`;
  const ftr = document.getElementById("ftr");
  if (ftr) ftr.innerHTML =
    `<div class="wrap"><a href="about.html">About</a><a href="contact.html">Contact</a><a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms</a>
     <p>© ${new Date().getFullYear()} ${SITE.name}. All rights reserved.</p></div>`;
  document.querySelectorAll("[data-email]").forEach(e => { e.textContent = SITE.email; e.href = "mailto:" + SITE.email; });
}

function card(a) {
  return `<a class="card" href="article.html?id=${encodeURIComponent(a.id)}">
    ${a.image ? `<img src="${esc(a.image)}" alt="" loading="lazy">` : ""}
    <div><span class="cat">${esc(a.category)}</span><h3>${esc(a.title)}</h3>
    <p class="sum">${esc(a.summary)}</p><span class="meta">${esc(a.author)}, ${fmt(a.date)}</span></div></a>`;
}

function home() {
  const cat = params.get("cat");
  const list = ARTICLES.filter(a => !cat || a.category === cat);
  const el = document.getElementById("app");
  document.title = (cat ? cat + " | " : "") + SITE.name;
  if (!list.length) { el.innerHTML = `<div class="empty"><h2>No stories in ${esc(cat || "this section")} yet</h2><p>Check back soon.</p></div>`; return; }
  const [f, ...rest] = list;
  el.innerHTML = (cat ? `<h1>${esc(cat)}</h1>` : "") +
    `<a class="lead" href="article.html?id=${encodeURIComponent(f.id)}" style="text-decoration:none">
      ${f.image ? `<img src="${esc(f.image)}" alt="">` : "<div></div>"}
      <div class="t"><span class="cat">${esc(f.category)}</span><h2>${esc(f.title)}</h2>
      <p class="sum">${esc(f.summary)}</p><span class="meta">${esc(f.author)}, ${fmt(f.date)}</span></div></a>
     <div class="grid">${rest.map(card).join("")}</div>`;
}

function article() {
  const a = ARTICLES.find(x => x.id === params.get("id"));
  const el = document.getElementById("app");
  if (!a) { el.innerHTML = `<div class="empty"><h2>Story not found</h2><p><a href="index.html">Go to the home page</a></p></div>`; return; }
  document.title = a.title + " | " + SITE.name;
  const m = document.querySelector('meta[name=description]'); if (m) m.content = a.summary;
  const more = ARTICLES.filter(x => x.id !== a.id && x.category === a.category).slice(0, 3);
  el.innerHTML = `<article class="art">
    ${a.sample ? `<div class="notice">Sample article. Delete it from articles.js before publishing.</div>` : ""}
    <span class="cat">${esc(a.category)}</span><h1>${esc(a.title)}</h1>
    <p class="meta">By ${esc(a.author)}, ${fmt(a.date)}</p>
    ${a.image ? `<img src="${esc(a.image)}" alt="${esc(a.title)}">` : ""}
    <div class="body">${a.body.map(p => `<p>${esc(p)}</p>`).join("")}</div>
    ${a.sources && a.sources.length ? `<div class="src"><strong>Sources:</strong> ${a.sources.map(s => `<a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.name)}</a>`).join(", ")}</div>` : ""}
  </article>${more.length ? `<h2 style="margin-top:48px">More in ${esc(a.category)}</h2><div class="grid">${more.map(card).join("")}</div>` : ""}`;
}

chrome();
const mode = document.body.dataset.page;
if (mode === "home") home();
if (mode === "article") article();
