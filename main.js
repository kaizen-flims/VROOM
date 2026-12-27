import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/inter/latin-900.css";
import "./style.css";
import "./showroom.css";
import { art, artwork } from "./exhibits.js";
import { icon } from "./icons";
import { embed } from "./model";
import { categories, featured, legacy } from "./catalog";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const main = $("main"),
  modal = $("#modal");
const repo = "https://github.com/kaizen-flims/VROOM";
const models = import.meta.glob("./vehicles/*.json", {
  eager: true,
  import: "default",
});
const entries = Object.entries(models).map(([path, v]) => ({
  ...v,
  id: path.split("/").pop().slice(0, -5),
}));
const lookup = new Map(entries.map((v) => [v.id, v]));
const byId = (id) => lookup.get(id);
const all = [
  ...featured.map(byId),
  ...entries
    .filter((v) => !featured.includes(v.id))
    .sort((a, b) => a.make.localeCompare(b.make)),
];
const subset = (cat) => all.filter((v) => v.category === cat);
const group = (key) =>
  Object.hasOwn(categories, key) ? categories[key] : null;
const img = (id) => "./images/" + id + ".webp";
const esc = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const external = (url, text) =>
  `<a class="inline" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(text)} ${icon("up")}</a>`;
const act = (a, label, inner, cl = "circle") =>
  `<button data-act="${a}" aria-label="${esc(label)}" title="${esc(label)}" class="${cl}">${inner}</button>`;
const stringifyId = (i) => String(i).padStart(2, "0");
const href = (v) => "#/vehicle/" + v.id;
let saved = new Set(),
  slide = 0,
  cleanup,
  toastTimer,
  lastView,
  gesture,
  route = "";
try {
  const savedData = JSON.parse(localStorage.getItem("vroom") || "[]");
  saved = new Set(
    savedData.map((i) => (typeof i === "number" ? legacy[i] : i)).filter(byId),
  );
} catch {}
function notify(message) {
  clearTimeout(toastTimer);
  $("#toast").textContent = message;
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), 3400);
}
function updateBookmarks() {
  $("#garage").innerHTML =
    icon("bookmark") +
    "<span>My garage</span>" +
    (saved.size ? `<b>${saved.size}</b>` : "");
  for (let btn of $$("[data-save]")) {
    const id = btn.dataset.save;
    btn.setAttribute("aria-pressed", saved.has(id));
    const title = saved.has(id) ? "Remove from garage" : "Save to garage";
    btn.title = title;
    btn.setAttribute("aria-label", title + ": " + byId(id).name);
  }
}
function save(id) {
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  try {
    localStorage.setItem("vroom", JSON.stringify([...saved]));
    notify(saved.has(id) ? "Saved to your garage" : "Removed from your garage");
  } catch {
    notify("Browser storage unavailable. Changes last until you reload.");
  }
  if (route === "garage") renderGarage();
  updateBookmarks();
}
const bookmark = (v) =>
  `<button class="circle save" data-save="${v.id}">${icon("bookmark")}</button>`;
function measurement(value, unit, tag = "span") {
  const label = `<${tag}>${unit}</${tag}>`;
  return unit === "Mach" ? `${label} ${value}` : `${value} ${label}`;
}
function specs(v) {
  const def = group(v.category).stats;
  return `<dl class="stats">${Object.entries(def)
    .map(
      ([key, [label, unit]]) =>
        `<div><dt>${label}</dt><dd>${measurement(v.stats[key], unit)}</dd></div>`,
    )
    .join("")}</dl>`;
}
function poster(v, cl = "") {
  return `<img class="photo ${cl} ${v.id}" src="${img(v.id)}" loading="lazy" alt="">`;
}
const viewButton = (v) =>
  act(
    "view:" + v.id,
    "View " + v.name + " in 3D",
    icon("cube") + "View in 3D",
    "btn primary",
  );
function feature() {
  const v = byId(featured[slide]);
  const { top, bottom } = art[v.id];
  return `<div class="poster" data-machine="${v.id}" style="--sky:${top};--ground:${bottom}">
 ${artwork(v.id)}
 <div class="wrap caption">
 <div class="identity"><a class="type-label" href="#/collection/${v.category}">${group(v.category).title}</a>
 <h1><a href="${href(v)}" title="Vehicle details" aria-label="${esc(v.make)} ${esc(v.name)}">${esc(v.name)} ${icon("up")}</a></h1></div>
 ${specs(v)}
 <div class="actions">${viewButton(v)}${bookmark(v)}</div>
 </div>
 </div>`;
}
function carousel() {
  return `<div class="turn">${act("prev", "Previous vehicle", icon("left"))}${act("next", "Next vehicle", icon("right"))}</div>
 <div class="sequence" role="group" aria-label="Choose featured vehicle">
 <span class="current">${stringifyId(slide + 1)}</span>
 ${featured.map((id, i) => `<button data-slide="${i}" aria-label="Show ${esc(byId(id).name)}" title="${esc(byId(id).name)}" aria-pressed="${i === slide}"></button>`).join("")}
 <span>${stringifyId(featured.length)}</span></div>`;
}
let request = 0;
async function go(i) {
  if (route !== "") return;
  const dest = (i + featured.length) % featured.length;
  const ticket = ++request;
  if (dest === slide) return;
  const img = new Image();
  img.src = "./exhibits/" + featured[dest] + ".webp";
  try {
    await img.decode();
  } catch {
    if (request === ticket) notify("Could not load image. Please try again.");
    return;
  }
  if (ticket !== request || route !== "") return;
  const layer = $("#featured");
  layer.parentNode.classList.remove("debut");
  layer.querySelectorAll(".leaving").forEach((item) => item.remove());
  const old = layer.querySelector(".poster");
  if (old.contains(document.activeElement))
    document
      .querySelector('[data-slide="' + dest + '"]')
      .focus({ preventScroll: true });
  const forward = i > slide;
  slide = dest;
  old.classList.remove("entering");
  old.setAttribute("inert", "");
  old.setAttribute("aria-hidden", "true");
  old.classList.add("leaving");
  layer.insertAdjacentHTML("beforeend", feature());
  const next = layer.lastElementChild;
  next.style.setProperty("--direction", forward ? 1 : -1);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) old.remove();
  else {
    next.classList.add("entering");
    setTimeout(() => {
      old.remove();
      next.classList.remove("entering");
    }, 760);
  }
  $$("[data-slide]").forEach((b, j) =>
    b.setAttribute("aria-pressed", j === slide),
  );
  $(".current").textContent = stringifyId(slide + 1);
  updateBookmarks();
}
const banner = () =>
  `<section class="join"><div><div class="eyebrow"><i></i>Community</div><h2>What should we add next?</h2><p>Suggest a vehicle, correct a spec or share a model you made.</p></div><a href="#/community" class="btn secondary">Get involved ${icon("right")}</a></section>`;
function showroom() {
  main.innerHTML = `<section class="hero debut" aria-label="Featured vehicles" aria-roledescription="carousel"><div id="featured" aria-live="polite" aria-atomic="true">${feature()}</div>${carousel()}</section>
 <div class="wrap lower"><div class="section-title"><h2>Browse by category</h2><a href="#/collection" class="inline">View all ${all.length} ${icon("right")}</a></div>
 <div class="categories">${Object.entries(categories)
   .map(
     ([key, c]) =>
       `<a class="category" href="#/collection/${key}">${poster(byId(c.cover))}<div><strong>${c.title}</strong><span>${subset(key).length} vehicles</span></div>${icon("up")}</a>`,
   )
   .join("")}</div>
 ${banner()}</div>`;
}
function card(v) {
  return `<article class="vehicle"><a href="${href(v)}">${poster(v)}<div><small>${esc(v.make)}</small><h3>${esc(v.name)}</h3></div></a>${bookmark(v)}</article>`;
}
const grid = (vs) => `<div class="grid">${vs.map(card).join("")}</div>`;
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]/g, "");
function matches(q, list = all) {
  return list.filter((v) =>
    normalize(
      [v.make, v.name, v.edition, group(v.category).title, v.artist].join(" "),
    ).includes(normalize(q)),
  );
}
const searchBox = (id) =>
  `<label class="search">${icon("search")}<input id="${id}" type="search" placeholder="Search vehicles or artists" aria-label="Search vehicles or artists" maxlength="80" autocomplete="off"></label>`;
const filters = (cat, path, includeAll) =>
  `<div class="filters">${Object.entries(
    includeAll ? { all: { title: "All" }, ...categories } : categories,
  )
    .map(
      ([k, c]) =>
        `<a href="#/${path}/${k}" ${k === cat ? 'aria-current="page"' : ""}>${c.title}</a>`,
    )
    .join("")}</div>`;
function collection(key) {
  const cat = group(key) ? key : "all";
  main.innerHTML = `<div class="wrap page"><div class="section-title"><h1>Collection</h1>${searchBox("filter")}</div>
 ${filters(cat, "collection", true)}
 <div id="results"></div>${banner()}</div>`;
  const filter = () => {
    const results = matches(
      $("#filter").value,
      cat === "all" ? all : subset(cat),
    );
    $("#results").innerHTML = results.length
      ? grid(results)
      : '<div class="empty"><h2>No vehicles found</h2><button data-act="clear" class="btn secondary">Clear search</button></div>';
    updateBookmarks();
  };
  $("#filter").oninput = filter;
  filter();
}
function renderGarage() {
  main.innerHTML = `<div class="wrap page"><h1>My garage</h1>
 ${saved.size ? `<p>Saved in this browser on this device.</p>${grid([...saved].map(byId))}` : `<div class="empty">${icon("garage")}<h2>Your garage is empty</h2><p>Use the bookmark on any vehicle to save it here.</p><a class="btn primary" href="#/collection">Explore collection ${icon("right")}</a></div>`}</div>`;
}
function compare(key, left, right) {
  const cat = group(key) ? key : "cars";
  const list = subset(cat);
  const a = list.find((v) => v.id === left) || list[0];
  const b =
    list.find((v) => v.id === right && v !== a) || list.find((v) => v !== a);
  const column = (
    v,
    i,
  ) => `<div class="choice"><a aria-label="Details for ${esc(v.name)}" href="${href(v)}">${poster(v)}<span>${icon("up")}</span></a>
 <select aria-label="${i ? "Second" : "First"} vehicle">${list.map((item) => `<option value="${item.id}" ${item === v ? "selected" : ""}>${esc(item.make + " " + item.name)}</option>`).join("")}</select></div>`;
  main.innerHTML = `<div class="wrap page compare"><div class="section-title"><h1>Compare</h1>${act("share", "Copy comparison link", icon("link") + "Copy link", "btn secondary")}</div>
 ${filters(cat, "compare", false)}
 <div class="pair">${column(a, 0)}${column(b, 1)}</div>
 ${Object.entries(group(cat).stats)
   .map(([k, [label, unit]]) => {
     const item = (v) =>
       `<span>${measurement(v.stats[k], unit, "small")}</span>`;
     return `<div class="comparison">${item(a)}<b>${label}</b>${item(b)}</div>`;
   })
   .join("")}
 <div class="comparison">${external(a.source, "Source")}<b>Specifications</b>${external(b.source, "Source")}</div></div>`;
  $$(".choice select").forEach(
    (el, i) =>
      (el.onchange = () => {
        const other = i ? a : b;
        const otherId = other.id === el.value ? (i ? b : a).id : other.id;
        const pair = i ? [otherId, el.value] : [el.value, otherId];
        history.replaceState(
          null,
          "",
          "#/compare/" + cat + "/" + pair.join("/"),
        );
        compare(cat, ...pair);
        $$(".choice select")[i].focus({ preventScroll: true });
      }),
  );
}
function detail(v) {
  main.innerHTML = `<div class="wrap page"><a class="inline back" href="#/collection/${v.category}">${icon("left")} ${group(v.category).title}</a>
 <div class="detail"><div class="scene">${poster(v)}${viewButton(v)}</div>
 <div><div class="eyebrow"><i></i>${esc(v.make)}</div><h1>${esc(v.name)}</h1><p>${esc(v.edition)}</p>
 ${specs(v)}<p>${esc(v.story)}</p>
 <div class="actions"><a href="#/compare/${v.category}/${v.id}" class="btn secondary">${icon("compare")} Compare</a>${bookmark(v)}${act("share", "Copy vehicle link", icon("link"))}</div>
 </div></div>
 <div class="credits"><span>3D by ${external(v.model, v.artist)}</span><span>${esc(v.imageCredit)}</span>${external(v.source, "Specification source")}${act("fix:" + v.id, "Suggest a correction", "Suggest a correction", "inline")}</div>
 <div class="section-title"><h2>More ${group(v.category).title.toLowerCase()}</h2></div>
 ${grid(subset(v.category).filter((x) => x !== v))}</div>`;
}
function community() {
  main.innerHTML = `<div class="wrap page community">
 <div class="eyebrow"><i></i>Open-source project</div><h1>Build VROOM with us</h1>
 <p>Every entry pairs an artist’s model with a source for the numbers. You can help with either.</p>
 <div class="contribute"><div><h2>Grow the collection</h2><p>Tell us which machine belongs here and where to find its specs. You’ll review your draft on GitHub before posting it publicly.</p>
 ${act("suggest", "Suggest a vehicle", icon("plus") + "Suggest a vehicle", "btn primary")}
 ${external(repo + "/issues", "See open suggestions")}</div>
 <div><h2>Show your work</h2><p>Inspect a self-contained GLB up to 20 MB. The preview runs on your device. Share a public Sketchfab link when you’re ready.</p>
 <input hidden id="glb" type="file" accept=".glb">
 ${act("preview", "Preview a GLB", icon("cube") + "Preview a GLB", "btn secondary")}
 ${act("artist", "Submit a model", "Submit a model" + icon("up"), "inline")}</div>
 <div><h2>Work on the code</h2><p>Add an entry with a JSON file and a WebP cover, or help improve the viewer. The contribution guide includes a working example.</p>
 <a class="btn secondary" href="${repo}/blob/main/CONTRIBUTING.md">Read the guide ${icon("up")}</a>
 ${external(repo, "Open repository")}</div></div>
 <h2>Model credits</h2><p>Artist embeds may show a different trim or year. The illustrations are separate from the models.</p>
 <div class="artists">${all.map((v) => `<div><a href="${href(v)}">${esc(v.name)}</a>${external(v.model, v.artist)}</div>`).join("")}</div></div>`;
  $("#glb").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    openModal(
      "Local preview",
      '<div class="viewer"><p>Preparing model…</p></div><p>Drag to orbit. Pinch or scroll to zoom. No file is uploaded.</p>',
      "wide",
    );
    const host = modal.querySelector(".viewer");
    try {
      const stop = await (await import("./stage")).preview(host, file);
      if (host.isConnected) cleanup = stop;
      else stop?.();
    } catch {
      host.textContent =
        "Cannot preview this model. Use a self-contained GLB up to 20 MB with standard textures.";
    }
  };
}
function openModal(title, html, cl = "") {
  modal.className = cl;
  modal.innerHTML = `<div class="modal-title"><h2 id="modal-title">${esc(title)}</h2>${act("close", "Close", icon("close"))}</div>${html}`;
  modal.showModal();
}
function view(v) {
  if (v.id === "gt3") return studio(v);
  openModal(
    v.name,
    `<div class="viewer remote">${poster(v)}<p>Opening Sketchfab…</p></div>
 <div class="byline"><span>Model by ${esc(v.artist)}</span>${external(v.model, "Open on Sketchfab")}</div>
 <p>Drag to orbit. Pinch or scroll to zoom. If the viewer is blocked, open the model directly.</p>`,
    "wide",
  );
  cleanup = embed(modal.querySelector(".viewer"), v);
}
function search() {
  openModal("Find a vehicle", searchBox("query") + '<div id="hits"></div>');
  const input = $("#query");
  const show = () => {
    $("#hits").innerHTML =
      matches(input.value)
        .map(
          (v) =>
            `<a href="${href(v)}">${poster(v)}<span><small>${esc(v.make)}</small>${esc(v.name)}</span>${icon("right")}</a>`,
        )
        .join("") || "<p>No matches. Try another name or category.</p>";
  };
  input.oninput = show;
  input.onkeydown = (e) => {
    if (e.key === "Enter") $("#hits a")?.click();
  };
  input.focus();
  show();
}
function submit(kind, v) {
  const label = v
    ? "Correct an entry"
    : kind === "artist"
      ? "Submit a model"
      : "Suggest a vehicle";
  openModal(
    label,
    `<form id="proposal" target="_blank" rel="noopener" action="${repo}/issues/new" method="get">
 <label>Make and model<input id="which" required maxlength="90" pattern=".*\\S.*" placeholder="e.g. Ferrari 458 Italia" value="${v ? esc(v.make + " " + v.name) : ""}"></label>
 <label>${kind === "artist" ? "Sketchfab model link" : "Specification source"}<input id="url" required type="url" pattern="https://.+" maxlength="320" placeholder="https://…"></label>
 <label>${v ? "What needs correcting?" : kind === "artist" ? "Artist credit and licence" : "Why include this vehicle?"}<textarea id="why" maxlength="550" required rows="3"></textarea></label>
 <input name="title" type="hidden"><input name="body" type="hidden">
 <p>Next, sign in to GitHub and review your public issue. Nothing is posted automatically.</p><button class="btn primary">Continue to GitHub ${icon("up")}</button></form>`,
  );
  $("#proposal").onsubmit = (e) => {
    const f = e.target;
    f.elements.title.value = label + " — " + $("#which").value.trim();
    f.elements.body.value =
      $("#why").value.trim() +
      "\n\nReference: " +
      $("#url").value +
      (v ? "\n\nEntry: vehicles/" + v.id + ".json" : "");
  };
}
function menu(open) {
  $("#nav").classList.toggle("visible", open);
  const b = $('[data-act="menu"]');
  b.setAttribute("aria-expanded", open);
  b.innerHTML = icon(open ? "close" : "menu");
}
function render() {
  request++;
  const [page, x, y, z] = location.hash.replace(/^#\/?/, "").split("/");
  route = page;
  if (modal.open) modal.close();
  menu(false);
  if (page === "collection") collection(x);
  else if (page === "garage") renderGarage();
  else if (page === "compare") compare(x, y, z);
  else if (page === "community") community();
  else if (page === "vehicle" && byId(x)) detail(byId(x));
  else {
    route = "";
    showroom();
  }
  document.body.classList.toggle("on-stage", !route);
  const navPage = route === "vehicle" ? "collection" : route;
  $$("#nav a,#garage").forEach((a) => {
    if (a.hash === "#/" + navPage) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  document.title = route
    ? $("h1").textContent + " · VROOM"
    : "VROOM — Explore machines in 3D";
  updateBookmarks();
  if (lastView !== undefined) {
    main.focus({ preventScroll: true });
    scrollTo(0, 0);
  }
  lastView = page;
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button,a");
  if (b?.matches(".skip")) {
    e.preventDefault();
    main.focus();
    main.scrollIntoView();
    return;
  }
  if (!b) {
    if (!e.target.closest("header")) menu(false);
    return;
  }
  if (b.dataset.act !== "menu") menu(false);
  if (b.hash && b.hash === location.hash) {
    if (modal.open) modal.close();
    scrollTo(0, 0);
  }
  if (b.dataset.save) return save(b.dataset.save);
  if (b.dataset.slide) return go(+b.dataset.slide);
  const [action, id] = (b.dataset.act || "").split(":");
  switch (action) {
    case "menu":
      menu(!$("#nav").classList.contains("visible"));
      break;
    case "close":
      modal.close();
      break;
    case "prev":
      go(slide - 1);
      break;
    case "next":
      go(slide + 1);
      break;
    case "view":
      view(byId(id));
      break;
    case "clear":
      $("#filter").value = "";
      $("#filter").oninput();
      $("#filter").focus();
      break;
    case "search":
      search();
      break;
    case "preview":
      $("#glb").click();
      break;
    case "suggest":
    case "fix":
    case "artist":
      submit(action, byId(id));
      break;
    case "share":
      try {
        await navigator.clipboard.writeText(location.href);
        notify("Link copied");
      } catch {
        openModal(
          "Copy this link",
          '<input readonly aria-label="Link" id="url">',
        );
        $("#url").value = location.href;
        $("#url").select();
      }
      break;
  }
});
modal.addEventListener("close", () => {
  cleanup?.();
  cleanup = null;
  modal.replaceChildren();
});
modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      modal.close();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
  if (
    modal.open ||
    e.ctrlKey ||
    e.altKey ||
    e.metaKey ||
    e.target.closest("input,select,textarea")
  )
    return;
  if (e.key === "/") {
    e.preventDefault();
    search();
  }
  if (e.key === "ArrowLeft" || e.key === "ArrowRight")
    go(slide + (e.key === "ArrowRight" ? 1 : -1));
});
main.addEventListener(
  "touchstart",
  (e) => {
    gesture =
      e.target.closest("#featured") && e.touches.length === 1
        ? e.touches[0]
        : null;
  },
  { passive: true },
);
main.addEventListener(
  "touchend",
  (e) => {
    if (!gesture || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - gesture.clientX,
      dy = e.changedTouches[0].clientY - gesture.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6)
      go(slide + (dx < 0 ? 1 : -1));
    gesture = null;
  },
  { passive: true },
);
$('[data-act="search"]').innerHTML = icon("search");
window.addEventListener("hashchange", render);
render();
async function studio(v) {
  const colors = [
    ["#fb3616", "Vermilion"],
    ["#f4bd18", "Racing yellow"],
    ["#1163dc", "Cobalt"],
    ["#e7edf0", "Chalk"],
    ["#23232a", "Graphite"],
  ];
  openModal(
    v.name,
    `<div class="viewer remote">${poster(v)}<p>Loading 3D studio…</p></div>
 <div class="swatches" hidden>${colors.map(([color, name], i) => `<button data-color="${color}" style="--color:${color}" aria-label="${name}" title="${name}" aria-pressed="${!i}"></button>`).join("")}
 <button class="reset">Reset view</button></div>
 <div class="byline"><span>3D by ${external(v.model, v.artist)} · ${external("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0")}</span>
 <span>Adapted by ${external("https://github.com/gioeledallapozza/porsche-gt3rs-configurator", "gioeledallapozza")} · VROOM paint & lighting</span></div><p>Drag to orbit. Pinch or scroll to zoom.</p>`,
    "wide",
  );
  const el = modal.querySelector(".viewer");
  try {
    const stop = await (await import("./stage")).preview(el);
    if (!el.isConnected) stop?.();
    else cleanup = stop;
  } catch (error) {
    if (el.isConnected) {
      el.nextElementSibling.hidden = true;
      el.innerHTML =
        poster(v) +
        "<p>The studio could not load. Open the model on Sketchfab below.</p>";
      console.warn("Unable to render studio", error);
    }
  }
}
