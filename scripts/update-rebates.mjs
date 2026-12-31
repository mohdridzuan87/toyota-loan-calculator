// Kemas kini rebates.json dari laman promo bulanan Toyota Malaysia.
// Dijalankan oleh GitHub Actions setiap hari (.github/workflows/rebates.yml) atau manual: node scripts/update-rebates.mjs
import { readFileSync, writeFileSync, existsSync, appendFileSync } from "node:fs";

const SRC = "https://www.toyota.com.my/en/promotions/monthly-promo.html";
const OUT = new URL("../rebates.json", import.meta.url);

// Tajuk promo (selepas dinormalkan) -> nama varian dalam data.js
const MAP = {
  "VIOS": ["Vios 1.5E AT", "Vios 1.5G AT"],
  "VIOS HEV": ["Vios 1.5 HEV AT"],
  "VIOS HEV GR SPORT": ["Vios 1.5 HEV GR Sport"],
  "COROLLA GR SPORT": ["Corolla GR Sport"],
  "HILUX GR SPORT": ["Hilux GR Sport 2.8 AT 4WD"],
  "YARIS": ["Yaris 1.5E AT", "Yaris 1.5G AT"],
  "YARIS CROSS": ["Yaris Cross 1.5S"],
  "YARIS CROSS HEV": ["Yaris Cross 1.5S HEV"],
  "COROLLA": ["Corolla 1.8G"],
  "COROLLA CROSS": ["Corolla Cross 1.8V AT"],
  "COROLLA CROSS HEV": ["Corolla Cross HEV"],
  "COROLLA CROSS HEV GR SPORT": ["Corolla Cross HEV GR Sport"],
  "CAMRY": ["Camry 2.5V AT"],
  "CAMRY HEV": ["Camry 2.5 HEV"],
  "VELOZ": ["Veloz 1.5 AT"],
  "INNOVA ZENIX": ["Innova Zenix 2.0V"],
  "INNOVA ZENIX HEV": ["Innova Zenix 2.0 HEV"],
  "FORTUNER": ["Fortuner 2.4 AT 4WD", "Fortuner 2.7 SRZ AT 4WD", "Fortuner 2.8 VRZ AT 4WD"],
  "HILUX": ["Hilux Double Cab 2.4E MT 4WD", "Hilux Double Cab 2.4E AT 4WD", "Hilux Double Cab 2.4V AT 4WD", "Hilux Double Cab 2.8 Rogue AT 4WD"],
  "HILUX SINGLE CAB": ["Hilux Single Cab 2.4 MT 4WD"],
  "HIACE": ["Hiace Panel Van 3.0 Turbo Diesel"],
  "HIACE SLWB": ["Hiace SLWB 2.8 Turbo Diesel"],
  "HARRIER HEV": ["Harrier 2.5 HEV"],
  "ALPHARD": ["Alphard 2.4T Executive Lounge"],
  "VELLFIRE": ["Vellfire 2.5"],
  "VELLFIRE HEV": ["Vellfire 2.5 HEV Executive Lounge"]
};

// Manual correction (Wan, 1 Dec 2026): Toyota's NEW YARIS tile (RM7,500) bundles a RM5,000 rebate with a free aerokit worth RM2,500.
// Applies only while the tile still shows `tile`; if Toyota changes the figure the site follows Toyota again.
const CASH_OVERRIDE = { "YARIS": { tile: 7500, cash: 5000 } };
// Promo Toyota yang sengaja TIDAK ada dalam loan calculator (bukan varian di data.js): tak dikira "tidak dipetakan" supaya workflow tak gagal.
// Hilux BEV & bZ4X (EV). Hiace SLWB dimasukkan semula atas arahan Wan (11 Dis 2026). Tambah di sini jika Toyota letak model baharu yang memang tak dipakai.
const IGNORED = new Set(["HILUX BEV", "BZ4X"]);
const norm = s => String(s || "").toUpperCase().replace(/\bALL-NEW\b|\bNEW\b/g, " ")
  .replace(/HYBRID ELECTRIC/g, "HEV").replace(/\s+/g, " ").trim();
const num = s => { const m = String(s || "").match(/RM\s?([\d,]+)/i); return m ? +m[1].replace(/,/g, "") : 0; };

const res = await fetch(SRC, { headers: { "User-Agent": "Mozilla/5.0 (sa-toolkit rebate updater)" } });
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const html = await res.text();

const tiles = [];
for (const m of html.matchAll(/window\.component_promotion_tiles__\d+\s*=\s*(\{[\s\S]*?\});\s*<\/script>/g)) {
  try { tiles.push(...(JSON.parse(m[1]).lists || [])); } catch { /* abaikan blok rosak */ }
}
if (!tiles.length) throw new Error("Tiada data promo dijumpai — struktur laman mungkin berubah; rebates.json tidak diubah.");

// Bulan promo: ikut tajuk rasmi di laman ("DECEMBER PROMO"). Nama folder gambar hanya sandaran
// (Toyota kadang-kadang kekalkan folder bulan lama, cth. 1 Dis 2026 masih november-2026).
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const myt = new Date(Date.now() + 8 * 36e5); // waktu Malaysia
const titleM = html.match(new RegExp("\\b(" + MONTHS.join("|") + ")\\s+PROMO\\b", "i"));
const pathM = html.match(/\/promotions\/([a-z]+)-(\d{4})\//i);
// 1 Jan 2027: tajuk tiada bulan, gambar di /promotions/january-promo-2027/ (pathM lama terambil folder November). Ambil folder paling kerap.
const folder = {}; for (const f of html.matchAll(/\/promotions\/(january|february|march|april|may|june|july|august|september|october|november|december)-promo-(20\d\d)\//gi)) { const k = f[1][0].toUpperCase() + f[1].slice(1).toLowerCase() + " " + f[2]; folder[k] = (folder[k] || 0) + 1; }
const folderTop = Object.keys(folder).sort((x, y) => folder[y] - folder[x])[0];
let month = folderTop || (pathM ? pathM[1][0].toUpperCase() + pathM[1].slice(1).toLowerCase() + " " + pathM[2] : "");
if (titleM) {
  const m = MONTHS.findIndex(x => x.toLowerCase() === titleM[1].toLowerCase());
  let y = myt.getUTCFullYear(); const gap = m - myt.getUTCMonth(); // promo Disember yang masih berjalan pada Januari = tahun lepas, dan sebaliknya
  if (gap > 6) y--; else if (gap < -6) y++;
  month = MONTHS[m] + " " + y;
}

// Nilai promo ikut LABEL ("Promo worth up to" / "Promo from"): Toyota kadang-kadang letak dalam medan ansuran (cth. New Yaris, Dis 2026).
// "Service Voucher" (cth. Hiace) bukan rebate tunai, tidak ditolak daripada harga.
const isPromo = s => /promo/i.test(s || ""), isVoucher = s => /voucher/i.test(s || "");
const promoOf = l => {
  if (isVoucher(l.discountAmount) || isVoucher(l.discountLabel) || isVoucher(l.installmentsLabel)) return { label: l.discountLabel, text: l.discountAmount, amount: 0 };
  if (num(l.discountAmount)) return { label: l.discountLabel, text: l.discountAmount, amount: num(l.discountAmount) };
  if (isPromo(l.installmentsLabel)) return { label: l.installmentsLabel, text: l.installmentsAmount, amount: num(l.installmentsAmount) };
  return { label: l.discountLabel, text: l.discountAmount, amount: 0 };
};
const byGrade = {}, raw = [], unmapped = [], missed = [];
for (const l of tiles) {
  const key = norm(l.title);
  const promo = promoOf(l); let amount = promo.amount;
  // Jika syarat sebut rebate tunai (cth. "RM3,500 rebate"), guna nilai tunai tertinggi
  const cash = [...String(l.conditionsText || "").matchAll(/RM\s?([\d,]+)\s*(?:cash\s*)?rebate/gi)].map(x => +x[1].replace(/,/g, ""));
  if (cash.length) amount = Math.max(...cash);
  const ov = CASH_OVERRIDE[key]; if (ov && amount === ov.tile) amount = ov.cash;
  raw.push({ title: l.title, label: (promo.label || "").trim(), amount: (promo.text || "").trim(), conditions: l.conditionsText || "", used: amount });
  if (MAP[key]) for (const g of MAP[key]) byGrade[g] = amount;
  else if (!IGNORED.has(key)) unmapped.push(l.title);
  if (!amount && !IGNORED.has(key) && !isVoucher(JSON.stringify([l.discountAmount, l.discountLabel, l.installmentsLabel]))) missed.push(l.title);
}

const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : {};
const same = prev.month === month && JSON.stringify(prev.byGrade) === JSON.stringify(byGrade);
const out = { month, source: SRC, updatedAt: same ? prev.updatedAt : myt.toISOString().slice(0, 10), byGrade, raw, unmapped };
writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n");
console.log(`${same ? "Tiada perubahan" : "DIKEMAS KINI"} · ${month} · ${Object.keys(byGrade).length} varian · tidak dipetakan: ${unmapped.join(", ") || "-"}`);
// Model dalam senarai promo tetapi nilainya tidak dapat dibaca, atau tajuk tidak dikenali: beritahu (langkah akhir workflow gagal -> e-mel)
const warn = [...missed.map(x => "tiada nilai: " + x), ...unmapped.map(x => "tidak dipetakan: " + x)];
if (warn.length) {
  console.log("::warning::Rebate perlu disemak - " + warn.join("; "));
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, "warn=1\n");
}
