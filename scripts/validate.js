import { readdirSync, readFileSync, lstatSync } from "node:fs";
import assert from "node:assert/strict";
import { categories, featured, legacy } from "../catalog.js";
import { art, artwork } from "../exhibits.js";

const entries = new Map(),
  names = new Set();
for (const name of readdirSync("vehicles")) {
  assert.match(name, /^[a-z0-9]+(?:-[a-z0-9]+)*\.json$/);
  const id = name.slice(0, -5);
  const path = "vehicles/" + name;
  assert(lstatSync(path).isFile(), path);
  const v = JSON.parse(readFileSync(path, "utf8"));
  for (const field of [
    "make",
    "name",
    "edition",
    "story",
    "source",
    "artist",
    "model",
    "imageCredit",
  ]) {
    assert(
      typeof v[field] === "string" && v[field].trim().length > 0,
      name + " missing " + field,
    );
  }
  assert(Object.hasOwn(categories, v.category), name + " invalid category");
  const identity = [v.make, v.name, v.edition].join(" ").toLowerCase();
  assert(!names.has(identity), "duplicate: " + identity);
  names.add(identity);
  const source = new URL(v.source);
  assert(
    source.protocol === "https:" && !source.username && !source.password,
    name + " expected HTTPS source",
  );
  assert.match(
    v.model,
    /^https:\/\/sketchfab\.com\/3d-models\/[a-zA-Z0-9_-]+-[a-f0-9]{32}$/,
  );
  const stats = categories[v.category].stats;
  assert.deepEqual(
    Object.keys(v.stats).sort(),
    Object.keys(stats).sort(),
    name + " expected category fields",
  );
  for (const [key, val] of Object.entries(v.stats))
    assert(Number.isFinite(val) && val > 0, name + " invalid " + key);
  const cover = "public/images/" + id + ".webp";
  checkImage(cover);
  entries.set(id, v);
}
for (const [key, c] of Object.entries(categories)) {
  assert.equal(
    entries.get(c.cover)?.category,
    key,
    "Missing or mismatched category cover",
  );
  assert(
    [...entries.values()].filter((v) => v.category === key).length >= 2,
    "Compare needs two vehicles for " + key,
  );
}
for (const id of [...featured, ...legacy])
  assert(entries.has(id), "Missing " + id);
assert.equal(new Set(featured).size, featured.length);
function checkImage(cover) {
  assert(lstatSync(cover).isFile(), cover);
  const img = readFileSync(cover);
  assert(
    img.length <= 512 * 1024 &&
      img.toString("ascii", 0, 4) === "RIFF" &&
      img.toString("ascii", 8, 12) === "WEBP",
    cover + " expected WebP under 512 KiB",
  );
}
for (const id of featured) {
  assert(
    art[id]?.word && art[id]?.edge && art[id]?.top && art[id]?.bottom,
    "Missing poster data for " + id,
  );
  checkImage("public/exhibits/" + id + ".webp");
  const base = "https://example.org/VROOM/";
  const src = base + "exhibits/" + id + ".webp";
  const poster = artwork(id, base + "#/");
  assert(
    poster.includes("--art:url('" + src + "')"),
    "Poster edge fills must resolve from the page for " + id,
  );
  assert(
    poster.includes('src="' + src + '"') &&
      poster.includes('href="' + src + '"'),
    "Poster layers must share a URL for " + id,
  );
}
const glb = readFileSync("public/models/gt3.glb");
assert.equal(glb.toString("ascii", 0, 4), "glTF");
assert.equal(glb.readUInt32LE(8), glb.length);
const info = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
assert(
  info.nodes.some((n) => n.name === "Chassis_Paint"),
  "Studio needs the named paint mesh",
);
console.log(
  entries.size +
    " vehicles validated, including category references, covers, featured posters and Porsche studio asset.",
);
