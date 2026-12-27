import "@fontsource/barlow-condensed/latin-900.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-700.css";
import "./style.css";
const vehicles = [
  [
    "Supercars",
    "GT3 RS",
    "Porsche",
    "911 GT3 RS",
    "296 km/h",
    "518 hp",
    "3.2 s",
    "0–100 km/h",
  ],
  [
    "Superbikes",
    "ZX-10R",
    "Kawasaki",
    "Ninja ZX-10R",
    "998 cc",
    "203 PS",
    "4",
    "Cylinders",
  ],
  [
    "Fighter jets",
    "F-22",
    "Lockheed Martin",
    "F-22 Raptor",
    "Mach 2+",
    "13.56 m",
    "2",
    "Engines",
  ],
  [
    "Airliners",
    "CONCORDE",
    "Aérospatiale / BAC",
    "Concorde",
    "Mach 2.04",
    "25.6 m",
    "4",
    "Engines",
  ],
];
const $ = (s) => document.querySelector(s);
const icon = (path) =>
  '<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round"><path d="' +
  path +
  '"/></svg>';
const mark = icon("M6 3H18V21L12 17L6 21Z");
$("#garage").insertAdjacentHTML("afterbegin", mark);
$("#save").innerHTML = mark;
$("#explore").insertAdjacentHTML(
  "afterbegin",
  icon("M12 2L22 7.5V17L12 22L2 17V7.5ZM2 7.5L12 13L22 7.5M12 13V22M12 2V4"),
);
let current = 0,
  saved = new Set(),
  dispose;
try {
  saved = new Set(
    JSON.parse(localStorage.vroom || "[]").filter((i) => vehicles[i]),
  );
} catch {}
const dialog = $("dialog"),
  panel = $("#panel");
const card = (i) =>
  '<button data-id="' +
  i +
  '"><small>0' +
  (i + 1) +
  "</small><strong>" +
  vehicles[i][0] +
  '</strong><img src="./v' +
  i +
  '.webp" alt=""><span><svg width="17" height="17" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 13L13 3M3 3H13V13"/></svg></span></button>';
$("#cards").innerHTML = vehicles.map((_, i) => card(i)).join("");
function select(i) {
  current = (i + 4) % 4;
  const [category, title, make, name, a, b, c, label] = vehicles[current];
  $("#category").textContent = category;
  $("#number").innerHTML = "0" + (current + 1) + " <em>/ 04</em>";
  $("h1").textContent = title;
  $("#hero").dataset.idno = current;
  $("#picture").innerHTML =
    '<img src="./v' + current + '.webp" alt="' + name + '">';
  $("#maker").textContent = make;
  $("h2").textContent = name;
  $("#stats").innerHTML = [a, b, c]
    .map(
      (x, j) =>
        "<div><small>" +
        [
          current === 1
            ? "Displacement"
            : current === 3
              ? "Cruise speed"
              : "Top speed",
          current > 1 ? "Wingspan" : "Power",
          label,
        ][j] +
        "</small>" +
        x +
        "</div>",
    )
    .join("");
  $("#garage b").textContent = saved.size;
  $("#save").setAttribute("aria-pressed", saved.has(current));
  document
    .querySelectorAll("#cards button")
    .forEach((b, j) => b.setAttribute("aria-pressed", j === current));
}
select(0);
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-id]");
  if (b) {
    dialog.close();
    select(+b.dataset.id);
    window.scrollTo(0, 0);
  }
});
$("#next").onclick = () => select(current + 1);
$("#prev").onclick = () => select(current - 1);
$("#show").onclick = $("#home").onclick = () => {
  select(0);
  window.scrollTo(0, 0);
};
$("#save").onclick = () => {
  if (saved.has(current)) saved.delete(current);
  else saved.add(current);
  try {
    localStorage.vroom = JSON.stringify([...saved]);
  } catch {}
  select(current);
};
function open(title, html) {
  $("h3").textContent = title;
  panel.innerHTML = html;
  dialog.showModal();
}
$("#collection").onclick = () =>
  open("Collection", vehicles.map((_, i) => card(i)).join(""));
$("#garage").onclick = () =>
  open(
    "Garage",
    saved.size
      ? [...saved].map(card).join("")
      : "<p>Your garage is empty. Use the bookmark beside Explore 3D to save a vehicle here.</p>",
  );
$("#close").onclick = () => dialog.close();
dialog.onclose = () => {
  dispose?.();
  dispose = null;
  panel.innerHTML = "";
};
$("#picture").onclick = $("#explore").onclick = async () => {
  open(
    vehicles[current][3],
    '<div id="viewer">Loading model…</div><footer>Concept model · Drag to orbit · Pinch or scroll to zoom <button id="reset">Reset view</button></footer>',
  );
  const el = $("#viewer");
  try {
    const { view } = await import("./model.js");
    if (el.isConnected) dispose = view(el, current);
  } catch {
    el.textContent = "3D unavailable. Check your connection and WebGL support.";
  }
};
onkeydown = (e) => {
  if (!dialog.open && ["ArrowLeft", "ArrowRight"].includes(e.key))
    select(current + (e.key === "ArrowRight" ? 1 : -1));
};
