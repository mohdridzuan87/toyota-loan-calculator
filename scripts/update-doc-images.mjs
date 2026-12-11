// Tukar PDF senarai harga & MaxCheck rasmi (docs.json) kepada PNG <=500 KB untuk dikongsi terus ke WhatsApp.
// Hasil: assets/docs/*.png + doc-images.json. Dijalankan selepas update-docs.mjs (GitHub Actions 1hb & 15hb).
// Manual: npm ci --prefix scripts && node scripts/update-doc-images.mjs
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import * as mupdf from "mupdf";
import sharp from "sharp";

const ROOT = new URL("../", import.meta.url);
const DIR = new URL("assets/docs/", ROOT), OUT = new URL("doc-images.json", ROOT);
const UA = { "User-Agent": "Mozilla/5.0 (toyota-loan-calculator docs updater)" };
const MAX = 500_000; // had saiz (bait)
const EDGES = [2800, 2600, 2400, 2200, 2000, 1800, 1600, 1400, 1200]; // sisi panjang (px): guna yang terbesar dalam had
const RENDER = "1"; // naikkan jika cara render berubah (nama fail ikut kandungan PDF + versi ini)

// Halaman MaxCheck yang kod modelnya sama tetapi BUKAN varian semasa
const SKIP = [
  ["fortuner", /FORTUNER 2\.4VRZ \(/i],     // lama, minyak mineral; semasa = "2.4VRZ / 2.4"
  ["yaris", /Limited Edition/i],
  ["corolla-cross", /GR-S 1\.8G \(Auto\)/i], // GR-S petrol lama; GR Sport semasa = HEV
  ["hilux", /launched (before|below) September 2020/i]
];

const docs = JSON.parse(readFileSync(new URL("docs.json", ROOT), "utf8"));
const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : { files: {} };
mkdirSync(DIR, { recursive: true });

const cache = {};
async function load(url) {
  if (cache[url]) return cache[url];
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.subarray(0, 5).toString() !== "%PDF-") throw new Error("bukan PDF");
  const doc = mupdf.Document.openDocument(buf, "application/pdf");
  return cache[url] = { doc, n: doc.countPages(), hash: createHash("sha1").update(buf).update(RENDER).digest("hex").slice(0, 10) };
}
const text = (d, i) => d.doc.loadPage(i).toStructuredText().asText();

async function png(d, i) {
  const name = `${d.hash}-${i + 1}.png`, file = new URL(name, DIR);
  if (existsSync(file) && statSync(file).size <= MAX) return name;
  const page = d.doc.loadPage(i), b = page.getBounds(), w = b[2] - b[0], h = b[3] - b[1];
  const s = EDGES[0] / Math.max(w, h);
  const full = Buffer.from(page.toPixmap(mupdf.Matrix.scale(s, s), mupdf.ColorSpace.DeviceRGB, false, true).asPNG());
  for (const e of EDGES) {
    const out = await sharp(full).resize(e, e, { fit: "inside", kernel: "lanczos3" }).png({ palette: true, colours: 256, quality: 100, effort: 10, compressionLevel: 9, dither: .5 }).toBuffer();
    if (out.length <= MAX) { writeFileSync(file, out); return name; }
  }
  throw new Error("tidak muat 500 KB");
}

// Baris tajuk di atas "Model Code:" pada halaman MaxCheck
function head(t) {
  const L = t.split("\n").map(s => s.trim()).filter(Boolean), m = L.findIndex(s => /^Model Code/i.test(s));
  return { title: L.slice(Math.max(0, m - 2), m).join(" "), codes: m < 0 ? [] : L[m].match(/[A-Z]{2,5}\d{2,3}/g) || [], all: t.replace(/\s+/g, " ") };
}
const sizes = t => [...new Set(t.match(/(?<![\d.])\d\.\d(?=[A-Z\s/(]|$)/g) || [])];

// Label pendek butang bila satu model ada beberapa PDF senarai harga (cth. Hiace: Panel Van / SLWB): buang spesifikasi enjin
const short = l => String(l || "").replace(/\s+\d\.\d[^(]*/, " ").replace(/\s+/g, " ").trim();
const files = {}, errors = [];
for (const id of Object.keys(docs.priceList)) {
  let codes = "";
  for (const x of docs.priceList[id]) try {
    const d = await load(x.url); files[x.url] = [];
    for (let i = 0; i < d.n; i++) { codes += text(d, i).toUpperCase(); files[x.url].push({ src: await png(d, i), label: d.n > 1 ? String(i + 1) : docs.priceList[id].length > 1 ? short(x.label) : "" }); }
  } catch (e) { errors.push(`harga ${id}: ${e.message}`); delete files[x.url]; }
  // MaxCheck: hanya halaman yang kod modelnya ada dalam senarai harga semasa
  const pages = [];
  for (const x of docs.maxcheck[id] || []) try {
    const d = await load(x.url);
    for (let i = 0; i < d.n; i++) { const h = head(text(d, i)); pages.push({ x, d, i, ...h, hit: h.codes.some(c => codes.includes(c)) }); }
  } catch (e) { errors.push(`MaxCheck ${id} ${x.label}: ${e.message}`); }
  const ok = p => !SKIP.some(([c, re]) => c === id && (re.test(p.title) || re.test(p.all)));
  let use = pages.filter(p => p.hit && ok(p));
  if (!use.length && pages.length === 1) use = pages; // senarai harga tanpa kod model (cth. Veloz): satu halaman sahaja, selamat
  if (pages.length && !use.length) errors.push(`MaxCheck ${id}: tiada halaman sepadan dengan varian semasa`);
  for (const p of use) try {
    const same = use.filter(q => q.x === p.x), tr = /manual/i.test(p.title) ? "Manual" : "Auto";
    const label = same.length > 1 ? `${sizes(p.title).join("/")} ${tr}`.trim() : p.x.label && p.x.label !== "Standard" ? p.x.label : /HEV/i.test(p.title) ? "HEV" : p.x.label === "Standard" ? (sizes(p.title).join("/") || "") : "";
    (files[p.x.url] ||= []).push({ src: await png(p.d, p.i), label, title: p.title });
  } catch (e) { errors.push(`MaxCheck ${id}: ${e.message}`); }
}

// PDF gagal dimuat turun kali ini tetapi pautannya masih sama: kekalkan imej lama
const urls = new Set([...Object.values(docs.priceList), ...Object.values(docs.maxcheck)].flat().map(x => x.url));
for (const u of urls) if (!files[u] && !cache[u] && prev.files[u] && prev.files[u].every(p => existsSync(new URL(p.src, DIR)))) files[u] = prev.files[u];

const keep = new Set(Object.values(files).flat().map(p => p.src));
for (const f of readdirSync(DIR)) if (f.endsWith(".png") && !keep.has(f)) unlinkSync(new URL(f, DIR));
const same = JSON.stringify(prev.files) === JSON.stringify(files);
writeFileSync(OUT, JSON.stringify({ updatedAt: same && prev.updatedAt ? prev.updatedAt : new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10), files }, null, 1) + "\n");
console.log(`${same ? "Tiada perubahan" : "DIKEMAS KINI"} · ${keep.size} imej · terbesar ${Math.max(0, ...[...keep].map(f => statSync(new URL(f, DIR)).size)) / 1000 | 0} KB`);
if (errors.length) { console.error("RALAT:\n- " + errors.join("\n- ")); process.exitCode = 1; }
