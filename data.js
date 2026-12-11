// Sumber: toyota.com.my/en/price-and-model-tools/price-list.html (22 Nov 2026)
// Harga OTR termasuk SST, tanpa insurans, Individual Private, Semenanjung Malaysia. Boleh berubah bila-bila masa.
const U = "https://www.toyota.com.my/en/models/";
window.CARS = [
  { id: "vios", name: "Vios", type: "Sedan", img: "assets/cars/vios.jpg", url: U + "vios.html",
    grades: [["Vios 1.5E AT", "Petrol", 90600], ["Vios 1.5G AT", "Petrol", 96600], ["Vios 1.5 HEV AT", "HEV", 103900], ["Vios 1.5 HEV GR Sport", "HEV", 109900]] },
  { id: "yaris", name: "Yaris", type: "Hatchback", img: "assets/cars/yaris.jpg", url: U + "yaris.html",
    grades: [["Yaris 1.5E AT", "Petrol", 90400], ["Yaris 1.5G AT", "Petrol", 96400]] },
  // Model lama (stok sebelum New Facelift). Tiada dalam senarai harga rasmi Toyota: harga & rebate dari Wan (2 Dis 2026), kekal manual (tidak ditimpa auto-update).
  { id: "yaris-old", name: "Old Yaris", type: "Hatchback", old: true, img: "assets/cars/yaris.jpg", url: U + "yaris.html",
    grades: [["Old Yaris 1.5E AT", "Petrol", 88000], ["Old Yaris 1.5G AT", "Petrol", 91600]] },
  { id: "yaris-cross", name: "Yaris Cross", type: "SUV", img: "assets/cars/yaris-cross.jpg", url: U + "yaris-cross-hybrid-electric/yaris-cross.html",
    grades: [["Yaris Cross 1.5S", "Petrol", 99900], ["Yaris Cross 1.5S HEV", "HEV", 109900]] },
  { id: "corolla", name: "Corolla", type: "Sedan", img: "assets/cars/corolla.jpg", url: U + "corolla.html",
    grades: [["Corolla 1.8G", "Petrol", 144800], ["Corolla GR Sport", "Petrol", 149800]] },
  { id: "corolla-cross", name: "Corolla Cross", type: "SUV", cc: 1798, img: "assets/cars/corolla-cross.jpg", url: U + "corolla-cross-hybrid-electric.html",
    grades: [["Corolla Cross 1.8V AT", "Petrol", 133800], ["Corolla Cross HEV", "HEV", 140800], ["Corolla Cross HEV GR Sport", "HEV", 148800]] },
  { id: "camry", name: "Camry", type: "Sedan", img: "assets/cars/camry.jpg", url: U + "camry-hybrid-electric.html",
    grades: [["Camry 2.5V AT", "Petrol", 221800], ["Camry 2.5 HEV", "HEV", 248800]] },
  { id: "veloz", name: "Veloz", type: "MPV", img: "assets/cars/veloz.jpg", url: U + "veloz.html",
    grades: [["Veloz 1.5 AT", "Petrol", 95000]] },
  { id: "zenix", name: "Innova Zenix", type: "MPV", img: "assets/cars/zenix.jpg", url: U + "zenix.html",
    grades: [["Innova Zenix 2.0V", "Petrol", 165000], ["Innova Zenix 2.0 HEV", "HEV", 202000]] },
  { id: "fortuner", name: "Fortuner", type: "SUV", img: "assets/cars/fortuner.jpg", url: U + "fortuner.html",
    grades: [["Fortuner 2.4 AT 4WD", "Diesel", 195880], ["Fortuner 2.7 SRZ AT 4WD", "Petrol", 202880], ["Fortuner 2.8 VRZ AT 4WD", "Diesel", 241880]] },
  { id: "hilux", name: "Hilux", type: "Pickup", img: "assets/cars/hilux.jpg", url: U + "hilux.html",
    grades: [["Hilux Single Cab 2.4 MT 4WD", "Diesel", 104880], ["Hilux Double Cab 2.4E MT 4WD", "Diesel", 117880], ["Hilux Double Cab 2.4E AT 4WD", "Diesel", 119880], ["Hilux Double Cab 2.4V AT 4WD", "Diesel", 149580], ["Hilux Double Cab 2.8 Rogue AT 4WD", "Diesel", 163080], ["Hilux GR Sport 2.8 AT 4WD", "Diesel", 173280]] },
  { id: "hiace", name: "Hiace", type: "Van", img: "assets/cars/hiace.jpg", url: U + "hiace.html",
    grades: [["Hiace Panel Van 3.0 Turbo Diesel", "Diesel", 127800], ["Hiace SLWB 2.8 Turbo Diesel", "Diesel", 172000]] },
  { id: "harrier", name: "Harrier", type: "SUV", img: "assets/cars/harrier.jpg", url: U + "harrier-hybrid-electric.html",
    grades: [["Harrier 2.5 HEV", "HEV", 289000]] },
  { id: "alphard", name: "Alphard", type: "MPV", img: "assets/cars/alphard.jpg", url: U + "alphard.html",
    grades: [["Alphard 2.4T Executive Lounge", "Petrol", 548000]] },
  { id: "vellfire", name: "Vellfire", type: "MPV", img: "assets/cars/vellfire.jpg", url: U + "vellfire.html",
    grades: [["Vellfire 2.5", "Petrol", 448000], ["Vellfire 2.5 HEV Executive Lounge", "HEV", 549900]] }
];

// Rebate / promo: https://www.toyota.com.my/en/promotions/monthly-promo.html (November 2026, dibaca 22 Nov 2026)
// Laman beri "Promo worth up to" (mungkin gabungan rebate + lain-lain); SA boleh ubah nilai dalam app.
// Yaris Cross: pilih RM3,500 rebate tunai (atau RM2,000 + baucar service RM2,000). Hiace: baucar service sahaja.
window.REBATES = {
  month: "November 2026",
  source: "https://www.toyota.com.my/en/promotions/monthly-promo.html",
  byGrade: {
    "Vios 1.5E AT": 12000, "Vios 1.5G AT": 12000, "Vios 1.5 HEV AT": 14000,
    "Yaris Cross 1.5S": 3500, "Yaris Cross 1.5S HEV": 3500,
    "Corolla 1.8G": 18000,
    "Corolla Cross 1.8V AT": 13000, "Corolla Cross HEV": 13000, "Corolla Cross HEV GR Sport": 13000,
    "Camry 2.5V AT": 20000, "Camry 2.5 HEV": 12000,
    "Veloz 1.5 AT": 3000,
    "Innova Zenix 2.0V": 10000, "Innova Zenix 2.0 HEV": 11000,
    "Fortuner 2.4 AT 4WD": 11000, "Fortuner 2.7 SRZ AT 4WD": 11000, "Fortuner 2.8 VRZ AT 4WD": 11000,
    "Hilux Single Cab 2.4 MT 4WD": 9000, "Hilux Double Cab 2.4E MT 4WD": 14000, "Hilux Double Cab 2.4E AT 4WD": 14000,
    "Hilux Double Cab 2.4V AT 4WD": 14000, "Hilux Double Cab 2.8 Rogue AT 4WD": 14000
  }
};

// Rebate manual untuk varian yang tiada dalam laman promo Toyota (digabung ke rebates.json oleh app.js). Aerokit percuma RM2,500 tidak ditolak dari harga.
window.MANUAL_REBATES = { "Old Yaris 1.5E AT": 12000, "Old Yaris 1.5G AT": 12000 };
// Kod model Toyota (Model Code) penuh termasuk akhiran, dari PDF senarai harga rasmi Toyota Malaysia (Peninsular, 16 Nov 2026; dibaca 2 Dis 2026).
// Poster papar kod penuh sebagai pill di sebelah nama model (di bawah nama jika tak muat). Varian tanpa kod tiada pill. Kemas kini bila Toyota tukar kod.
// Yaris baharu: PDF 16 Nov 2026 (E = 2E, G = 2F). Old Yaris: PDF Toyota 1 Jul 2026 yang Wan bagi (E = 2C RM88,000, G = 2D RM91,600).
window.MODEL_CODES = {
  "Vios 1.5E AT": "NGC102R-EEXMKE 1C", "Vios 1.5G AT": "NGC102R-EEXHKE 1D", "Vios 1.5 HEV AT": "NYC100R-EEXHBE 1E", "Vios 1.5 HEV GR Sport": "NYC100R-EEXGBE 1F",
  "Yaris 1.5E AT": "NSP151R-BHXRKE 2E", "Yaris 1.5G AT": "NSP151R-BHXGKE 2F",
  "Old Yaris 1.5E AT": "NSP151R-BHXRKE 2C", "Old Yaris 1.5G AT": "NSP151R-BHXGKE 2D",
  "Yaris Cross 1.5S": "NGC200R-EHXHKE 4A", "Yaris Cross 1.5S HEV": "NYC200R-EHXHBE 4B",
  "Corolla 1.8G": "ZRE211R-GEXEKE CY", "Corolla GR Sport": "ZRE211R-GEXXKE CZ",
  "Corolla Cross 1.8V AT": "ZSG10R-JHXEKE 3A", "Corolla Cross HEV": "ZVG10R-JHXEBE 3B", "Corolla Cross HEV GR Sport": "ZVG10R-JHXRBE 3D",
  "Camry 2.5V AT": "AXVA80R-JEZVBTHG", "Camry 2.5 HEV": "AXVH80R-JEXVBTHH",
  "Veloz 1.5 AT": "W151RE-LBQFM HK",
  "Innova Zenix 2.0V": "MAGA10R-BRXHBE MC", "Innova Zenix 2.0 HEV": "MAGH10R-BPXHBE MD",
  "Fortuner 2.4 AT 4WD": "GUN155R-SETLXE R1", "Fortuner 2.8 VRZ AT 4WD": "GUN156R-SETHXE R2", "Fortuner 2.7 SRZ AT 4WD": "TGN156R-SETHKE R3",
  "Hilux Single Cab 2.4 MT 4WD": "GUN125R-BEFLXE Q1", "Hilux Double Cab 2.4E MT 4WD": "GUN125R-DEFSXE Q2", "Hilux Double Cab 2.4E AT 4WD": "GUN125R-DETSXE Q3",
  "Hilux Double Cab 2.4V AT 4WD": "GUN125R-DETHXE Q4", "Hilux Double Cab 2.8 Rogue AT 4WD": "GUN126R-DETHXE Q5", "Hilux GR Sport 2.8 AT 4WD": "GUN126R-DETHXE Q6",
  "Hiace Panel Van 3.0 Turbo Diesel": "KDH201R-RBMDYE L4", "Hiace SLWB 2.8 Turbo Diesel": "GDH321R-EDTDYSW",
  "Harrier 2.5 HEV": "AXUH80R-ANXSB RJ",
  "Alphard 2.4T Executive Lounge": "TAHA40R-PFZVTE AN",
  "Vellfire 2.5": "AGH40R-PFXTKE VN", "Vellfire 2.5 HEV Executive Lounge": "AAHH40R-PFXZBE VV"
};

// Old Yaris guna senarai warna & harga warna yang SAMA dengan Yaris baharu (Wan, 2 Dis 2026). Gambar warna = badan Yaris baharu (tiada gambar warna model lama).
window.COLOUR_ALIAS = { "Old Yaris 1.5E AT": "Yaris 1.5E AT", "Old Yaris 1.5G AT": "Yaris 1.5G AT" };

// E-brochure rasmi (salinan dalam brochures/, sumber asal di bawah). Dikemas kini 22 Nov 2026.
const BR = "https://www.toyota.com.my/content/dam/malaysia/model-brochures/brochures/";
window.BROCHURES = {
  "vios": ["vios.pdf", BR + "vios/april-2026/toyota-vios-e-brochure.pdf"],
  "yaris": ["yaris.pdf", BR + "yaris/november-2026/v4/yaris-e-brochure.pdf"],
  "yaris-cross": ["yaris-cross.pdf", BR + "yaris-cross/october-2026/all-new-yaris-cross-hev-e-brochure.pdf"],
  "corolla": ["corolla.pdf", BR + "corolla/march-2026/v3/corolla-e-brochure.pdf"],
  "corolla-cross": ["corolla-cross.pdf", BR + "corolla-cross-hev/2026/october/corolla-cross-hev-e-brochure.pdf"],
  "camry": ["camry.pdf", BR + "camry-hev/2025/v1/Camry-HEV-Brochure.pdf"],
  "veloz": ["veloz.pdf", BR + "veloz/november-2026/veloz-e-brochure.pdf"],
  "zenix": ["zenix.pdf", BR + "august-2025/innova-zenix/v2/Innova-Zenix-e-Brochure.pdf"],
  "fortuner": ["fortuner.pdf", BR + "fortuner/2026/july/v2/fortuner-e-brochure.pdf"],
  "hilux": ["hilux.pdf", BR + "hilux/2026/october/hilux-gr-s-rogue-e-brochure.pdf"],
  "hiace": ["hiace.pdf", BR + "hiace/october-2026/hiace-e-brochure.pdf"],
  "harrier": ["harrier.pdf", BR + "harrier-hev/october-2026/v4/harrier-hev-e-brochure.pdf"],
  "alphard": ["alphard-vellfire.pdf", BR + "alphard-and-vellfire/november-2026/vellfire-alphard-e-brochure.pdf"],
  "vellfire": ["alphard-vellfire.pdf", BR + "alphard-and-vellfire/november-2026/vellfire-alphard-e-brochure.pdf"]
};
