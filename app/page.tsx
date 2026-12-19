"use client";

import React, { useState, useEffect } from "react";

interface IngredientItem {
  id: string;
  name: string;
  expandedIngredients: string;
  allergens: string[];
  calories: number;
  protein: number;
  fat: number;
  saturatedFat: number;
  transFat: number;
  carbohydrates: number;
  sugar: number;
  sodium: number;
  isCustom?: boolean;
  isTfda?: boolean;
  category?: string;
}

interface CookingMethodPreset {
  id: string;
  label: string;
  defaultWaterLoss: number;
  defaultOilAbsorb: number;
  defaultIsSolid: boolean;
}

const COOKING_METHODS: CookingMethodPreset[] = [
  { id: "liquid_sauce", label: "湯汁/調味料 (不計固形物)", defaultWaterLoss: 0, defaultOilAbsorb: 0, defaultIsSolid: false },
  { id: "stew_meat", label: "肉類炖煮 (失水25%)", defaultWaterLoss: 25, defaultOilAbsorb: 0, defaultIsSolid: true },
  { id: "sear_meat", label: "肉類過油定型 (吸油3%/失水20%)", defaultWaterLoss: 20, defaultOilAbsorb: 3, defaultIsSolid: true },
  { id: "stew_veg", label: "根莖蔬菜炖煮 (失水15%)", defaultWaterLoss: 15, defaultOilAbsorb: 0, defaultIsSolid: true },
  { id: "fry_veg", label: "蔬菜過油 (吸油5%/失水15%)", defaultWaterLoss: 15, defaultOilAbsorb: 5, defaultIsSolid: true },
  { id: "deep_fry", label: "裹粉油炸 (吸油12%/失水15%)", defaultWaterLoss: 15, defaultOilAbsorb: 12, defaultIsSolid: true },
  { id: "raw_solid", label: "原味固體/無損耗 (0%)", defaultWaterLoss: 0, defaultOilAbsorb: 0, defaultIsSolid: true },
];

interface RecipeRow {
  uid: string;
  ingredientId: string;
  weight: number;
  methodId: string;
  waterLossRate: number;
  oilAbsorbRate: number;
  isSolid: boolean;
}

interface PendingPhoto {
  id: string;
  previewUrl: string;
  blob: Blob;
}

const DEFAULT_INGREDIENTS: IngredientItem[] = [
  { id: "water", name: "水", expandedIngredients: "水", allergens: [], calories: 0, protein: 0, fat: 0, saturatedFat: 0, transFat: 0, carbohydrates: 0, sugar: 0, sodium: 0 },
  { id: "beef_rib", name: "牛肋條", expandedIngredients: "牛肉", allergens: [], calories: 295, protein: 17.5, fat: 24.5, saturatedFat: 10.2, transFat: 0.8, carbohydrates: 0, sugar: 0, sodium: 55 },
  { id: "radish", name: "白蘿蔔", expandedIngredients: "白蘿蔔", allergens: [], calories: 16, protein: 0.6, fat: 0.1, saturatedFat: 0, transFat: 0, carbohydrates: 3.6, sugar: 1.8, sodium: 38 },
  { id: "carrot", name: "紅蘿蔔", expandedIngredients: "紅蘿蔔", allergens: [], calories: 37, protein: 1.0, fat: 0.2, saturatedFat: 0, transFat: 0, carbohydrates: 8.5, sugar: 4.8, sodium: 56 },
  { id: "soy_sauce", name: "純釀造醬油(預設)", expandedIngredients: "醬油(水、非基因改造黃豆、小麥、食鹽、砂糖)", allergens: ["大豆", "含麩質之穀物"], calories: 68, protein: 7.2, fat: 0, saturatedFat: 0, transFat: 0, carbohydrates: 9.8, sugar: 4.5, sodium: 5200 },
  { id: "rock_sugar", name: "冰糖", expandedIngredients: "冰糖", allergens: [], calories: 387, protein: 0, fat: 0, saturatedFat: 0, transFat: 0, carbohydrates: 99.8, sugar: 99.8, sodium: 0 },
  { id: "soy_oil", name: "大豆沙拉油", expandedIngredients: "大豆沙拉油", allergens: [], calories: 884, protein: 0, fat: 100, saturatedFat: 15.6, transFat: 0.5, carbohydrates: 0, sugar: 0, sodium: 0 },
  { id: "lard", name: "精緻豬油", expandedIngredients: "豬油(台灣)", allergens: [], calories: 902, protein: 0, fat: 100, saturatedFat: 39.2, transFat: 0.2, carbohydrates: 0, sugar: 0, sodium: 0 },
  { id: "ginger", name: "老薑", expandedIngredients: "薑", allergens: [], calories: 38, protein: 1.3, fat: 0.3, saturatedFat: 0.1, transFat: 0, carbohydrates: 8.4, sugar: 1.2, sodium: 8 },
];

const EAN_L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const EAN_G = ["0100111", "0110011", "0011011", "0100001", "0011101", "0111001", "0000101", "0010001", "0001001", "0010111"];
const EAN_R = ["1110010", "1100110", "1101100", "1000010", "1011100", "1001110", "1010000", "1000100", "1001000", "1110100"];
const EAN_PARITY = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];

function buildEan13Data(rawInput: string): { code13: string; bits: string } {
  const digitsOnly = rawInput.replace(/\D/g, "").padEnd(12, "0").slice(0, 12);
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const n = parseInt(digitsOnly[i], 10);
    sum += i % 2 === 0 ? n : n * 3;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  const code13 = digitsOnly + String(checkDigit);

  const first = parseInt(code13[0], 10);
  const parity = EAN_PARITY[first];
  let bits = "101";
  for (let i = 1; i <= 6; i++) {
    const d = parseInt(code13[i], 10);
    bits += parity[i - 1] === "L" ? EAN_L[d] : EAN_G[d];
  }
  bits += "01010";
  for (let i = 7; i <= 12; i++) {
    const d = parseInt(code13[i], 10);
    bits += EAN_R[d];
  }
  bits += "101";
  return { code13, bits };
}

function Ean13BarcodeSvg({ value, height = 32, width = 114 }: { value: string; height?: number; width?: number }) {
  const { code13, bits } = buildEan13Data(value);
  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", backgroundColor: "white", padding: "1px 2px" }}>
      <svg width={width} height={height} viewBox={`0 0 105 ${height}`} style={{ display: "block" }}>
        {bits.split("").map((bit, idx) => {
          if (bit !== "1") return null;
          const isGuard = idx < 3 || (idx >= 45 && idx <= 49) || idx >= 92;
          return <rect key={idx} x={idx + 5} y={0} width={1} height={isGuard ? height : height - 4} fill="#000" />;
        })}
      </svg>
      <div style={{ fontSize: width < 100 ? 7.5 : 9, fontFamily: "monospace", letterSpacing: width < 100 ? 0.5 : 1.1, lineHeight: 1, marginTop: 1, color: "#000", fontWeight: 700 }}>
        {code13[0]} {code13.slice(1, 7)} {code13.slice(7)}
      </div>
    </div>
  );
}

// ================= 純本地離線 QR Code SVG 產生器（免外部網址、免套件） =================
const QR_GF_EXP = new Uint8Array(512);
const QR_GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    QR_GF_EXP[i] = x;
    QR_GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) QR_GF_EXP[i] = QR_GF_EXP[i - 255];
})();

function qrPolyMul(p: number[], q: number[]): number[] {
  const res = new Array(p.length + q.length - 1).fill(0);
  for (let i = 0; i < p.length; i++) {
    for (let j = 0; j < q.length; j++) {
      res[i + j] ^= p[i] === 0 || q[j] === 0 ? 0 : QR_GF_EXP[QR_GF_LOG[p[i]] + QR_GF_LOG[q[j]]];
    }
  }
  return res;
}

function qrRsEncode(data: number[], ecLen: number): number[] {
  let gen = [1];
  for (let i = 0; i < ecLen; i++) gen = qrPolyMul(gen, [1, QR_GF_EXP[i]]);
  const res = [...data, ...new Array(ecLen).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gen[j] === 0 ? 0 : QR_GF_EXP[QR_GF_LOG[gen[j]] + QR_GF_LOG[coef]];
      }
    }
  }
  return res.slice(data.length);
}

// 支援 Version 1~4 (ECC Level L)，最多可容納 78 個字元網址
const QR_VER_SPEC = [
  null,
  { size: 21, dataBytes: 19, ecBytes: 7, align: [] },
  { size: 25, dataBytes: 34, ecBytes: 10, align: [18] },
  { size: 29, dataBytes: 55, ecBytes: 15, align: [22] },
  { size: 33, dataBytes: 80, ecBytes: 20, align: [26] },
];

function buildOfflineQrMatrix(text: string): number[][] {
  const bytes = Array.from(new TextEncoder().encode(text || "https://line.me")).slice(0, 78);
  let ver = 1;
  while (ver < 4 && bytes.length + 2 > QR_VER_SPEC[ver]!.dataBytes) ver++;
  const spec = QR_VER_SPEC[ver]!;
  const size = spec.size;

  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);
  const maxBits = spec.dataBytes * 8;
  pushBits(0, Math.min(4, maxBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    codewords.push(byte);
  }
  let padIdx = 0;
  while (codewords.length < spec.dataBytes) {
    codewords.push(padIdx++ % 2 === 0 ? 0xec : 0x11);
  }

  const allBytes = [...codewords, ...qrRsEncode(codewords, spec.ecBytes)];
  const allBits: number[] = [];
  for (const b of allBytes) {
    for (let i = 7; i >= 0; i--) allBits.push((b >> i) & 1);
  }

  const grid: number[][] = Array.from({ length: size }, () => new Array(size).fill(-1));
  const isFunc: boolean[][] = Array.from({ length: size }, () => new Array(size).fill(false));

  const setFunc = (r: number, c: number, v: number) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      grid[r][c] = v;
      isFunc[r][c] = true;
    }
  };

  const drawFinder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const dark = inside && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setFunc(r0 + r, c0 + c, dark ? 1 : 0);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (const pos of spec.align) {
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const dark = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
        setFunc(pos + r, pos + c, dark ? 1 : 0);
      }
    }
  }

  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0 ? 1 : 0);
    setFunc(i, 6, i % 2 === 0 ? 1 : 0);
  }
  setFunc(size - 8, 8, 1);

  // Format info (ECC L = 01, Mask 0 = 000 -> 0x77c4)
  const fmt = 0x77c4;
  for (let i = 0; i <= 5; i++) setFunc(8, i, (fmt >> (14 - i)) & 1);
  setFunc(8, 7, (fmt >> 8) & 1);
  setFunc(8, 8, (fmt >> 7) & 1);
  setFunc(7, 8, (fmt >> 6) & 1);
  for (let i = 0; i <= 5; i++) setFunc(5 - i, 8, (fmt >> (5 - i)) & 1);
  for (let i = 0; i <= 6; i++) setFunc(size - 1 - i, 8, (fmt >> (14 - i)) & 1);
  for (let i = 0; i <= 7; i++) setFunc(8, size - 8 + i, (fmt >> (7 - i)) & 1);

  let bitIdx = 0;
  let up = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let i = 0; i < size; i++) {
      const r = up ? size - 1 - i : i;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!isFunc[r][c]) {
          const rawBit = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
          const maskBit = (r + c) % 2 === 0 ? 1 : 0; // Mask 0
          grid[r][c] = rawBit ^ maskBit;
        }
      }
    }
    up = !up;
  }
  return grid;
}

function OfflineQrCodeSvg({ value, size = 56 }: { value: string; size?: number }) {
  const matrix = buildOfflineQrMatrix(value);
  const dim = matrix.length;
  const quiet = 2;
  const total = dim + quiet * 2;
  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", backgroundColor: "white", padding: 2 }}>
      <svg width={size} height={size} viewBox={`0 0 ${total} ${total}`} shapeRendering="crispEdges" style={{ display: "block" }}>
        <rect width={total} height={total} fill="#FFFFFF" />
        {matrix.map((row, r) =>
          row.map((cell, c) =>
            cell === 1 ? <rect key={`${r}-${c}`} x={c + quiet} y={r + quiet} width={1} height={1} fill="#000000" /> : null
          )
        )}
      </svg>
      <span style={{ fontSize: 8, color: "#374151", marginTop: 1 }}>掃碼了解更多</span>
    </div>
  );
}

async function compressImage(file: File, maxWidth = 1024, asPng = false): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas 初始化失敗"));
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("圖片壓縮失敗"))),
        asPng ? "image/png" : "image/jpeg",
        0.85
      );
    };
    img.onerror = (err) => reject(err);
  });
}

function formatTwNutrient(val: number, type: "cal" | "macro" | "trans" | "sodium"): string {
  if (type === "cal") return val <= 4 ? "0" : Math.round(val).toString();
  if (type === "trans") return val <= 0.3 ? "0" : (Math.round(val * 10) / 10).toFixed(1);
  if (type === "sodium") return val <= 5 ? "0" : Math.round(val).toString();
  return val <= 0.5 ? "0" : (Math.round(val * 10) / 10).toFixed(1);
}

export default function FoodLabelMobileApp() {
  const [activeTab, setActiveTab] = useState<"scan" | "recipe" | "budget" | "compliance">("recipe");
  const [ingredients, setIngredients] = useState<IngredientItem[]>(DEFAULT_INGREDIENTS);
  const [tfdaLoading, setTfdaLoading] = useState(false);
  const [tfdaCount, setTfdaCount] = useState(0);

  // ================= 批次採購單價模型（簡單預算：僅計食材＋包材） =================
  interface PurchaseBatch {
    id: string;
    kind: "ingredient" | "packaging";
    name: string;
    linkedIngredientId?: string;
    buyPrice: number;
    buyQty: number;
    buyUnit: "g" | "kg" | "個" | "捲";
    qtyPerPack: number;
    extraQtyPerPack: number;
    lossRatePct: number;
  }

  const [purchaseBatches, setPurchaseBatches] = useState<PurchaseBatch[]>([
    {
      id: "batch_beef",
      kind: "ingredient",
      name: "牛肋條",
      linkedIngredientId: "beef_rib",
      buyPrice: 80,
      buyQty: 200,
      buyUnit: "g",
      qtyPerPack: 180,
      extraQtyPerPack: 0,
      lossRatePct: 0,
    },
    {
      id: "batch_foil",
      kind: "packaging",
      name: "錫箔紙兜",
      buyPrice: 185,
      buyQty: 250,
      buyUnit: "個",
      qtyPerPack: 1,
      extraQtyPerPack: 0,
      lossRatePct: 0,
    },
    {
      id: "batch_bag",
      kind: "packaging",
      name: "耐熱袋",
      buyPrice: 90,
      buyQty: 200,
      buyUnit: "個",
      qtyPerPack: 1,
      extraQtyPerPack: 0,
      lossRatePct: 0,
    },
  ]);
  const [batchPacks, setBatchPacks] = useState<number>(1);
  const [sellingPricePerPack, setSellingPricePerPack] = useState<number>(168);
  const [newPkgName, setNewPkgName] = useState<string>("");
  const [newPkgPrice, setNewPkgPrice] = useState<number>(100);
  const [newPkgQty, setNewPkgQty] = useState<number>(100);
  const [newPkgUnit, setNewPkgUnit] = useState<"個" | "捲" | "g" | "kg">("個");
  const [newPkgQtyPerPack, setNewPkgQtyPerPack] = useState<number>(1);

  const [labelLayout, setLabelLayout] = useState<"split_compact" | "small_horizontal" | "vertical_standard">("split_compact");
  const [companyLogo, setCompanyLogo] = useState<string | null>(null);
  const [logoHeight, setLogoHeight] = useState<number>(28);
  const [logoCropSrc, setLogoCropSrc] = useState<string | null>(null);
  const [cropBox, setCropBox] = useState({ left: 5, right: 5, top: 5, bottom: 5 });
  const [logoAutoClean, setLogoAutoClean] = useState<boolean>(true);
  const [codeType, setCodeType] = useState<"none" | "barcode" | "qrcode">("barcode");
  const [barcodeValue, setBarcodeValue] = useState<string>("471000000001");
  const [qrValue, setQrValue] = useState<string>("https://line.me");

  useEffect(() => {
    let customList: IngredientItem[] = [];
    let tfdaList: IngredientItem[] = [];

    try {
      const savedCustom = localStorage.getItem("custom_ingredients_v1");
      if (savedCustom) customList = JSON.parse(savedCustom);
    } catch {}

    try {
      const savedTfda = localStorage.getItem("tfda_ingredients_cache_v1");
      if (savedTfda) {
        tfdaList = JSON.parse(savedTfda);
        if (Array.isArray(tfdaList)) setTfdaCount(tfdaList.length);
      }
    } catch {}

    try {
      const savedLogo = localStorage.getItem("company_logo_v1");
      if (savedLogo) setCompanyLogo(savedLogo);
    } catch {}

    try {
      const savedBatches = localStorage.getItem("simple_budget_batches_v1");
      if (savedBatches) {
        const parsed = JSON.parse(savedBatches);
        if (Array.isArray(parsed) && parsed.length > 0) setPurchaseBatches(parsed);
      }
    } catch {}

    try {
      const savedBudget = localStorage.getItem("simple_budget_meta_v1");
      if (savedBudget) {
        const meta = JSON.parse(savedBudget);
        if (typeof meta.batchPacks === "number" && meta.batchPacks > 0) setBatchPacks(meta.batchPacks);
        if (typeof meta.sellingPricePerPack === "number") setSellingPricePerPack(meta.sellingPricePerPack);
      }
    } catch {}

    setIngredients([...DEFAULT_INGREDIENTS, ...customList, ...tfdaList]);
  }, []);

  const persistBatches = (next: PurchaseBatch[]) => {
    setPurchaseBatches(next);
    try {
      localStorage.setItem("simple_budget_batches_v1", JSON.stringify(next));
    } catch {}
  };

  const persistBudgetMeta = (packs: number, price: number) => {
    try {
      localStorage.setItem(
        "simple_budget_meta_v1",
        JSON.stringify({ batchPacks: packs, sellingPricePerPack: price })
      );
    } catch {}
  };

  const handleUploadLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setLogoCropSrc(reader.result as string);
      setCropBox({ left: 5, right: 5, top: 5, bottom: 5 });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleConfirmLogoCrop = () => {
    if (!logoCropSrc) return;
    const img = new Image();
    img.src = logoCropSrc;
    img.onload = () => {
      const sx = Math.round((img.width * cropBox.left) / 100);
      const sy = Math.round((img.height * cropBox.top) / 100);
      const sw = Math.max(10, Math.round((img.width * (100 - cropBox.left - cropBox.right)) / 100));
      const sh = Math.max(10, Math.round((img.height * (100 - cropBox.top - cropBox.bottom)) / 100));

      const maxOutW = 360;
      const scale = sw > maxOutW ? maxOutW / sw : 1;
      const outW = Math.round(sw * scale);
      const outH = Math.round(sh * scale);

      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

      if (logoAutoClean) {
        const imgData = ctx.getImageData(0, 0, outW, outH);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (lum > 185) {
            d[i + 3] = 0;
          } else {
            d[i] = 0;
            d[i + 1] = 0;
            d[i + 2] = 0;
            d[i + 3] = 255;
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }

      const base64 = canvas.toDataURL("image/png");
      setCompanyLogo(base64);
      localStorage.setItem("company_logo_v1", base64);
      setLogoCropSrc(null);
    };
  };

  const handleRemoveLogo = () => {
    setCompanyLogo(null);
    localStorage.removeItem("company_logo_v1");
  };

  const handleSyncTfdaDatabase = async () => {
    setTfdaLoading(true);
    try {
      const res = await fetch("/api/tfda");
      const json = await res.json();
      if (!res.ok) {
        alert("載入失敗：" + (json.error || "請稍後再試"));
        return;
      }
      localStorage.setItem("tfda_ingredients_cache_v1", JSON.stringify(json.data));
      setTfdaCount(json.count);
      setIngredients((prev) => [...prev.filter((i) => !i.isTfda), ...json.data]);
      alert(`🎉 已秒速載入食藥署精選 ${json.count} 筆核心食材庫！`);
    } catch {
      alert("連線發生錯誤，請檢查網路");
    } finally {
      setTfdaLoading(false);
    }
  };

  const handleImportGovFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTfdaLoading(true);

    try {
      const text = await file.text();
      const rawList = JSON.parse(text);
      if (!Array.isArray(rawList)) {
        alert("JSON 格式不符，請確認下載的是政府資料開放平臺的「食品營養成分資料集」JSON 檔");
        return;
      }

      const map = new Map<string, IngredientItem>();
      for (const row of rawList) {
        const id = String(row["整合編號"] || "").trim();
        const rawName = String(row["樣品名稱"] || "").trim();
        if (!id || !rawName) continue;

        if (!map.has(id)) {
          const cleanName = rawName.replace(/\(.*?\)/g, "").trim() || rawName;
          const category = String(row["食品分類"] || "").trim();
          const allergens: string[] = [];

          if (rawName.includes("蝦") || rawName.includes("蟹")) allergens.push("甲殼類");
          else if (category.includes("魚貝") || rawName.includes("魚")) allergens.push("魚類");
          if (category.includes("蛋") || rawName.includes("蛋")) allergens.push("蛋");
          if (category.includes("乳") || rawName.includes("奶") || rawName.includes("乳")) allergens.push("牛奶");
          if (rawName.includes("花生")) allergens.push("花生");
          if (rawName.includes("芝麻")) allergens.push("芝麻");
          if (rawName.includes("黃豆") || rawName.includes("大豆") || rawName.includes("豆腐") || rawName.includes("豆干")) {
            allergens.push("大豆");
          }
          if (rawName.includes("小麥") || rawName.includes("麵粉") || rawName.includes("麵條")) {
            allergens.push("含麩質之穀物");
          }

          map.set(id, {
            id: `tfda_${id}`,
            name: rawName,
            category,
            expandedIngredients: cleanName,
            allergens,
            calories: 0,
            protein: 0,
            fat: 0,
            saturatedFat: 0,
            transFat: 0,
            carbohydrates: 0,
            sugar: 0,
            sodium: 0,
            isTfda: true,
          });
        }

        const item = map.get(id)!;
        const itemName = String(row["分析項"] || "").trim();
        const val = parseFloat(String(row["每100克含量"] || "0")) || 0;

        if (itemName === "修正熱量" || (itemName === "熱量" && item.calories === 0)) item.calories = val;
        else if (itemName === "粗蛋白") item.protein = val;
        else if (itemName === "粗脂肪") item.fat = val;
        else if (itemName === "飽和脂肪") item.saturatedFat = val;
        else if (itemName === "反式脂肪") item.transFat = val;
        else if (itemName === "總碳水化合物") item.carbohydrates = val;
        else if (itemName === "糖質總量") item.sugar = val;
        else if (itemName === "鈉") item.sodium = val;
      }

      const resultList = Array.from(map.values());
      if (resultList.length === 0) {
        alert("檔案內找不到有效的食藥署食材資料");
        return;
      }

      localStorage.setItem("tfda_ingredients_cache_v1", JSON.stringify(resultList));
      setTfdaCount(resultList.length);
      setIngredients((prev) => [...prev.filter((i) => !i.isTfda), ...resultList]);
      alert(`🎉 成功解析並永久匯入完整衛福部食藥署 ${resultList.length} 筆食材資料庫！`);
    } catch {
      alert("檔案讀取失敗，請確認選取的是未損壞的 JSON 檔案");
    } finally {
      setTfdaLoading(false);
      e.target.value = "";
    }
  };

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickingForRowUid, setPickingForRowUid] = useState<string | null>(null);
  const [searchKeyword, setSearchKeyword] = useState("");

  const openIngredientPicker = (rowUid: string) => {
    setPickingForRowUid(rowUid);
    setSearchKeyword("");
    setPickerOpen(true);
  };

  const handleSelectIngredient = (ingId: string) => {
    if (pickingForRowUid) {
      setRows((prev) => prev.map((r) => (r.uid === pickingForRowUid ? { ...r, ingredientId: ingId } : r)));
    }
    setPickerOpen(false);
    setPickingForRowUid(null);
  };

  const kw = searchKeyword.toLowerCase();
  const filteredCustom = ingredients.filter(
    (i) => i.isCustom && (i.name.toLowerCase().includes(kw) || i.expandedIngredients.toLowerCase().includes(kw))
  );
  const filteredDefault = ingredients.filter(
    (i) => !i.isCustom && (i.name.toLowerCase().includes(kw) || i.expandedIngredients.toLowerCase().includes(kw))
  );

  const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([]);
  const [scanning, setScanning] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [scanForm, setScanForm] = useState<IngredientItem>({
    id: "",
    name: "",
    expandedIngredients: "",
    allergens: [],
    calories: 0,
    protein: 0,
    fat: 0,
    saturatedFat: 0,
    transFat: 0,
    carbohydrates: 0,
    sugar: 0,
    sodium: 0,
    isCustom: true,
  });
  const [allergenInput, setAllergenInput] = useState("");
  const [scanSuccessMsg, setScanSuccessMsg] = useState("");

  const handleAddPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    if (pendingPhotos.length + files.length > 4) {
      alert("單項調味料最多支援 4 張照片合併辨識");
      return;
    }
    try {
      const newPhotos: PendingPhoto[] = [];
      for (const file of files) {
        const blob = await compressImage(file, 1024, false);
        newPhotos.push({
          id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
          previewUrl: URL.createObjectURL(blob),
          blob,
        });
      }
      setPendingPhotos((prev) => [...prev, ...newPhotos]);
    } catch {
      alert("圖片處理失敗，請重試");
    } finally {
      e.target.value = "";
    }
  };

  const removePhoto = (id: string) => {
    setPendingPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleStartAiScan = async () => {
    if (pendingPhotos.length === 0) {
      alert("請先拍攝或選取至少 1 張照片");
      return;
    }
    setScanning(true);
    setWarnings([]);
    setScanSuccessMsg("");

    try {
      const formData = new FormData();
      pendingPhotos.forEach((p, idx) => formData.append("images", p.blob, `photo_${idx + 1}.jpg`));

      const res = await fetch("/api/ingredients/scan", { method: "POST", body: formData });
      const json = await res.json();

      if (!res.ok) {
        alert("辨識失敗：" + (json.error || "未知錯誤"));
      } else {
        const d = json.data;
        setScanForm({
          id: "custom_" + Date.now(),
          name: d.productName || "未命名調味料",
          expandedIngredients: d.ingredientsText || d.productName || "",
          allergens: d.allergens || [],
          calories: d.per100g.calories,
          protein: d.per100g.protein,
          fat: d.per100g.fat,
          saturatedFat: d.per100g.saturatedFat,
          transFat: d.per100g.transFat,
          carbohydrates: d.per100g.carbohydrates,
          sugar: d.per100g.sugar,
          sodium: d.per100g.sodium,
          isCustom: true,
        });
        setAllergenInput((d.allergens || []).join("、"));
        setWarnings(json.warnings || []);
        setScanSuccessMsg(
          `✅ 已合併辨識 ${d.conversionInfo.photoCount} 張照片！（基準：${
            d.conversionInfo.detectedBasis === "PER_SERVING_ONLY"
              ? `已自動將每份 ${d.conversionInfo.servingWeightGrams}g 換算為每 100g`
              : "每 100g/ml"
          }）請核對下方數據後按儲存。`
        );
      }
    } catch {
      alert("連線發生錯誤，請確認網路設定");
    } finally {
      setScanning(false);
    }
  };

  const handleSaveCustomIngredient = () => {
    if (!scanForm.name.trim()) {
      alert("請填寫調味料品名");
      return;
    }
    const finalItem: IngredientItem = {
      ...scanForm,
      id: scanForm.id || "custom_" + Date.now(),
      allergens: allergenInput.split(/[、,，]/).map((s) => s.trim()).filter(Boolean),
    };

    const customOnly = ingredients.filter((i) => i.isCustom && i.name !== finalItem.name);
    const updatedCustom = [finalItem, ...customOnly];
    localStorage.setItem("custom_ingredients_v1", JSON.stringify(updatedCustom));
    setIngredients((prev) => [...prev.filter((i) => !i.isCustom), ...updatedCustom]);

    setPendingPhotos([]);
    setScanSuccessMsg("");
    alert(`🎉 已將「${finalItem.name}」加入私有原料庫！現在可切換至「配方計算」選用。`);
    setActiveTab("recipe");
  };

  const [productTitle, setProductTitle] = useState("古早味紅燒牛腩調理包");
  const [cookingOilId, setCookingOilId] = useState<string>("soy_oil");
  const [actualCookedWeight, setActualCookedWeight] = useState<number | null>(500);
  const [showSolidWeight, setShowSolidWeight] = useState<boolean>(true);
  const [servings, setServings] = useState<number>(1);

  const [rows, setRows] = useState<RecipeRow[]>([
    { uid: "row_1", ingredientId: "water", weight: 240, methodId: "liquid_sauce", waterLossRate: 0, oilAbsorbRate: 0, isSolid: false },
    { uid: "row_2", ingredientId: "beef_rib", weight: 180, methodId: "sear_meat", waterLossRate: 20, oilAbsorbRate: 3, isSolid: true },
    { uid: "row_3", ingredientId: "radish", weight: 80, methodId: "stew_veg", waterLossRate: 15, oilAbsorbRate: 0, isSolid: true },
    { uid: "row_4", ingredientId: "carrot", weight: 40, methodId: "stew_veg", waterLossRate: 15, oilAbsorbRate: 0, isSolid: true },
    { uid: "row_5", ingredientId: "soy_sauce", weight: 35, methodId: "liquid_sauce", waterLossRate: 0, oilAbsorbRate: 0, isSolid: false },
    { uid: "row_6", ingredientId: "rock_sugar", weight: 12, methodId: "liquid_sauce", waterLossRate: 0, oilAbsorbRate: 0, isSolid: false },
    { uid: "row_7", ingredientId: "ginger", weight: 5, methodId: "liquid_sauce", waterLossRate: 0, oilAbsorbRate: 0, isSolid: false },
  ]);

  const addRow = () => {
    const firstItem = ingredients.find((i) => i.isCustom) || ingredients[0];
    setRows([
      ...rows,
      {
        uid: "row_" + Date.now(),
        ingredientId: firstItem.id,
        weight: 10,
        methodId: "liquid_sauce",
        waterLossRate: 0,
        oilAbsorbRate: 0,
        isSolid: false,
      },
    ]);
  };

  const removeRow = (uid: string) => setRows(rows.filter((r) => r.uid !== uid));

  const handleMethodChange = (rowUid: string, newMethodId: string) => {
    const preset = COOKING_METHODS.find((m) => m.id === newMethodId);
    if (!preset) return;
    setRows((prev) =>
      prev.map((r) =>
        r.uid === rowUid
          ? { ...r, methodId: newMethodId, waterLossRate: preset.defaultWaterLoss, oilAbsorbRate: preset.defaultOilAbsorb, isSolid: preset.defaultIsSolid }
          : r
      )
    );
  };

  const computeLabel = () => {
    let totalCal = 0, totalPro = 0, totalFat = 0, totalSat = 0, totalTrans = 0, totalCarb = 0, totalSug = 0, totalSod = 0;
    const allergenSet = new Set<string>();
    const weightMap: { name: string; weight: number }[] = [];

    let totalRawWeight = 0;
    let estimatedSolidWeight = 0;
    let estimatedTotalCookedWeight = 0;
    let totalAbsorbedOilWeight = 0;

    for (const r of rows) {
      const item = ingredients.find((i) => i.id === r.ingredientId);
      if (!item || r.weight <= 0) continue;

      totalRawWeight += r.weight;
      const rowOilWeight = r.weight * (r.oilAbsorbRate / 100);
      totalAbsorbedOilWeight += rowOilWeight;

      const rowCookedWeight = r.weight * (1 - r.waterLossRate / 100) + rowOilWeight;
      estimatedTotalCookedWeight += rowCookedWeight;
      if (r.isSolid) estimatedSolidWeight += rowCookedWeight;

      const factor = r.weight / 100;
      totalCal += item.calories * factor;
      totalPro += item.protein * factor;
      totalFat += item.fat * factor;
      totalSat += item.saturatedFat * factor;
      totalTrans += item.transFat * factor;
      totalCarb += item.carbohydrates * factor;
      totalSug += item.sugar * factor;
      totalSod += item.sodium * factor;

      item.allergens.forEach((a) => allergenSet.add(a));
      weightMap.push({ name: item.expandedIngredients || item.name, weight: r.weight });
    }

    const preEvapCookedWeight = Math.round(estimatedTotalCookedWeight);

    if (totalAbsorbedOilWeight > 0) {
      const oilItem = ingredients.find((i) => i.id === cookingOilId) || ingredients.find((i) => i.id === "soy_oil");
      if (oilItem) {
        const oilFactor = totalAbsorbedOilWeight / 100;
        totalCal += oilItem.calories * oilFactor;
        totalFat += oilItem.fat * oilFactor;
        totalSat += oilItem.saturatedFat * oilFactor;
        totalTrans += oilItem.transFat * oilFactor;
        weightMap.push({ name: oilItem.expandedIngredients, weight: totalAbsorbedOilWeight });
      }
    }

    const mergedMap = new Map<string, number>();
    for (const w of weightMap) mergedMap.set(w.name, (mergedMap.get(w.name) || 0) + w.weight);

    const sortedIngredients = Array.from(mergedMap.entries())
      .map(([name, weight]) => ({ name, weight }))
      .sort((a, b) => b.weight - a.weight);

    const ingredientListText = sortedIngredients.map((w) => w.name).join("、") || "無";
    const finalCookedWeight =
      actualCookedWeight !== null && actualCookedWeight > 0 ? actualCookedWeight : Math.max(10, preEvapCookedWeight);
    const autoEvapLoss = Math.max(0, preEvapCookedWeight - finalCookedWeight);
    const finalSolidWeight = Math.round(estimatedSolidWeight);
    const per100Factor = 100 / finalCookedWeight;
    const perServingFactor = 1 / (servings > 0 ? servings : 1);

    const per100 = {
      cal: totalCal * per100Factor,
      pro: totalPro * per100Factor,
      fat: totalFat * per100Factor,
      sat: totalSat * per100Factor,
      trans: totalTrans * per100Factor,
      carb: totalCarb * per100Factor,
      sug: totalSug * per100Factor,
      sod: totalSod * per100Factor,
    };

    const perServ = {
      cal: totalCal * perServingFactor,
      pro: totalPro * perServingFactor,
      fat: totalFat * perServingFactor,
      sat: totalSat * perServingFactor,
      trans: totalTrans * perServingFactor,
      carb: totalCarb * perServingFactor,
      sug: totalSug * perServingFactor,
      sod: totalSod * perServingFactor,
    };

    const calcKcal = per100.pro * 4 + per100.fat * 9 + per100.carb * 4;
    const kcalWarn =
      per100.cal > 10 && Math.abs(calcKcal - per100.cal) / per100.cal > 0.2
        ? "⚠️ 總熱量與三大營養素換算值落差超過 20%，請檢查原料數值"
        : null;

    return {
      ingredientListText,
      allergensText:
        allergenSet.size > 0
          ? `本產品含有${Array.from(allergenSet).join("、")}及其製品，不適合對其過敏體質者食用。`
          : "無",
      per100,
      perServ,
      kcalWarn,
      totalRawWeight,
      estimatedTotalCookedWeight: preEvapCookedWeight,
      autoEvapLoss,
      finalCookedWeight,
      finalSolidWeight,
      totalAbsorbedOilWeight: Math.round(totalAbsorbedOilWeight * 10) / 10,
    };
  };

  const labelResult = computeLabel();
  const servingWeight = Math.round(labelResult.finalCookedWeight / (servings || 1));

  // ================= 紅綠燈法規防呆檢核 =================
  const zeroThresholdChecks = [
    {
      label: "熱量",
      raw: labelResult.per100.cal,
      threshold: 4,
      unit: "kcal",
      shown: formatTwNutrient(labelResult.per100.cal, "cal"),
    },
    {
      label: "脂肪 / 飽和脂肪 / 碳水 / 糖",
      raw: Math.max(labelResult.per100.fat, labelResult.per100.sat, labelResult.per100.carb, labelResult.per100.sug),
      threshold: 0.5,
      unit: "g",
      shown: `${formatTwNutrient(labelResult.per100.fat, "macro")}/${formatTwNutrient(labelResult.per100.sat, "macro")}/${formatTwNutrient(labelResult.per100.carb, "macro")}/${formatTwNutrient(labelResult.per100.sug, "macro")}`,
    },
    {
      label: "反式脂肪",
      raw: labelResult.per100.trans,
      threshold: 0.3,
      unit: "g",
      shown: formatTwNutrient(labelResult.per100.trans, "trans"),
    },
    {
      label: "鈉",
      raw: labelResult.per100.sod,
      threshold: 5,
      unit: "mg",
      shown: formatTwNutrient(labelResult.per100.sod, "sodium"),
    },
  ];
  const nearZeroFlags = zeroThresholdChecks.filter((z) => z.raw > 0 && z.raw <= z.threshold);

  const complianceChecks = [
    {
      id: "fat_sum",
      title: "脂肪子項加總檢核",
      rule: "飽和脂肪 + 反式脂肪 ≤ 總脂肪",
      ok: labelResult.per100.sat + labelResult.per100.trans <= labelResult.per100.fat + 0.05,
      detail: `飽和 ${labelResult.per100.sat.toFixed(1)}g + 反式 ${labelResult.per100.trans.toFixed(1)}g vs 總脂肪 ${labelResult.per100.fat.toFixed(1)}g`,
    },
    {
      id: "kcal_diff",
      title: "熱量換算一致性檢核",
      rule: "與 4×蛋白 + 9×脂肪 + 4×碳水 落差 ≤ 20%",
      ok: !labelResult.kcalWarn,
      detail: labelResult.kcalWarn || "熱量與三大營養素換算值在合理範圍",
    },
    {
      id: "sugar_carb",
      title: "糖與碳水化合物邏輯檢核",
      rule: "糖 ≤ 碳水化合物",
      ok: labelResult.per100.sug <= labelResult.per100.carb + 0.05,
      detail: `糖 ${labelResult.per100.sug.toFixed(1)}g vs 碳水 ${labelResult.per100.carb.toFixed(1)}g`,
    },
    {
      id: "zero_threshold",
      title: "零值門檻與四捨五入提醒",
      rule: "熱量≤4、脂肪/飽和/碳水/糖≤0.5、反式≤0.3、鈉≤5 可標示為 0",
      ok: nearZeroFlags.length === 0,
      detail:
        nearZeroFlags.length > 0
          ? `偵測到接近零值門檻項目：${nearZeroFlags.map((f) => `${f.label}(${f.raw.toFixed(2)}→${f.shown})`).join("、")}`
          : "目前無接近零值門檻需特別確認的項目",
    },
    {
      id: "allergen_check",
      title: "過敏原與內容物完整性",
      rule: "內容物非空；含過敏原時需明確標示",
      ok: labelResult.ingredientListText !== "無" && labelResult.finalCookedWeight > 0 && servings >= 1,
      detail: `過敏原：${labelResult.allergensText}｜淨重 ${labelResult.finalCookedWeight}g、${servings} 份`,
    },
    {
      id: "font_height",
      title: "法定字高與版型提醒",
      rule: "一般包裝字高 ≥ 2.00mm（<100cm² 適用橫式豁免）",
      ok: labelLayout !== "small_horizontal" || labelResult.finalCookedWeight <= 300,
      detail:
        labelLayout === "small_horizontal"
          ? "已切換小包裝橫式版型（表面積 <100cm² 適用）"
          : "標準/雙欄版型，列印前請確認字高 ≥ 2.00mm",
    },
  ];
  const anomalyCount = complianceChecks.filter((c) => !c.ok).length;

  // ================= 簡單預算計算（批次採購單價模型，免算人工水電） =================
  const getBatchUnitCost = (b: PurchaseBatch) => (b.buyQty > 0 ? b.buyPrice / b.buyQty : 0);
  const getEffectiveQtyPerPack = (b: PurchaseBatch) => Math.max(0, b.qtyPerPack);
  const getBatchCostPerPack = (b: PurchaseBatch) => getEffectiveQtyPerPack(b) * getBatchUnitCost(b);

  const ingredientBatches = purchaseBatches.filter((b) => b.kind === "ingredient");
  const packagingBatches = purchaseBatches.filter((b) => b.kind === "packaging");

  const safePacks = Math.max(1, batchPacks);
  const ingredientCostPerPack = ingredientBatches.reduce((sum, b) => sum + getBatchCostPerPack(b), 0);
  const packagingCostPerPack = packagingBatches.reduce((sum, b) => sum + getBatchCostPerPack(b), 0);
  const extraPackagingCostPerPack = packagingBatches.reduce(
    (sum, b) => sum + Math.max(0, b.extraQtyPerPack) * (1 + Math.max(0, b.lossRatePct) / 100) * getBatchUnitCost(b),
    0
  );
  const totalBatchIngredientCost = ingredientCostPerPack * safePacks;
  const directCostPerPack = ingredientCostPerPack + packagingCostPerPack;
  const grossProfitPerPack = sellingPricePerPack - directCostPerPack;
  const grossMarginPct = sellingPricePerPack > 0 ? (grossProfitPerPack / sellingPricePerPack) * 100 : 0;

  const renderNutritionTable = (compact: boolean) => {
    const padCell = compact ? "1px 3px" : "2px 6px";
    const indentCell = compact ? "1px 3px 1px 10px" : "2px 6px 2px 16px";
    const fontSize = compact ? 9.5 : 12;

    return (
      <table style={{ width: "100%", borderCollapse: "collapse", border: "1.5px solid black", fontSize, lineHeight: compact ? 1.2 : 1.45, color: "black" }}>
        <thead>
          <tr>
            <th colSpan={3} style={{ borderBottom: "1px solid black", padding: compact ? "2px" : "4px", fontSize: compact ? 11 : 14 }}>
              營養標示
            </th>
          </tr>
          <tr>
            <td colSpan={3} style={{ borderBottom: "1.5px solid black", padding: compact ? "2px 3px" : "4px 6px" }}>
              每一份量 {servingWeight} 公克<br />
              本包裝含 {servings} 份
            </td>
          </tr>
          <tr style={{ borderBottom: "1px solid black" }}>
            <th style={{ textAlign: "left", padding: padCell }}></th>
            <th style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>每份</th>
            <th style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>每100公克</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ padding: padCell, whiteSpace: "nowrap" }}>熱量</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.perServ.cal, "cal")} 大卡</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.per100.cal, "cal")} 大卡</td>
          </tr>
          <tr>
            <td style={{ padding: padCell, whiteSpace: "nowrap" }}>蛋白質</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.perServ.pro, "macro")} 公克</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.per100.pro, "macro")} 公克</td>
          </tr>
          <tr>
            <td style={{ padding: padCell, whiteSpace: "nowrap" }}>脂肪</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.perServ.fat, "macro")} 公克</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.per100.fat, "macro")} 公克</td>
          </tr>
          <tr>
            <td style={{ padding: indentCell, whiteSpace: "nowrap" }}>飽和脂肪</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.perServ.sat, "macro")} 公克</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.per100.sat, "macro")} 公克</td>
          </tr>
          <tr>
            <td style={{ padding: indentCell, whiteSpace: "nowrap" }}>反式脂肪</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.perServ.trans, "trans")} 公克</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.per100.trans, "trans")} 公克</td>
          </tr>
          <tr>
            <td style={{ padding: padCell, whiteSpace: "nowrap" }}>碳水化合物</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.perServ.carb, "macro")} 公克</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.per100.carb, "macro")} 公克</td>
          </tr>
          <tr>
            <td style={{ padding: indentCell, whiteSpace: "nowrap" }}>糖</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.perServ.sug, "macro")} 公克</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.per100.sug, "macro")} 公克</td>
          </tr>
          <tr>
            <td style={{ padding: padCell, whiteSpace: "nowrap" }}>鈉</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.perServ.sod, "sodium")} 毫克</td>
            <td style={{ textAlign: "right", padding: padCell, whiteSpace: "nowrap" }}>{formatTwNutrient(labelResult.per100.sod, "sodium")} 毫克</td>
          </tr>
        </tbody>
      </table>
    );
  };

  const renderCodeGraphic = (compact: boolean) => {
    if (codeType === "none") return null;
    if (codeType === "barcode") {
      return <Ean13BarcodeSvg value={barcodeValue} height={compact ? 24 : 36} width={compact ? 88 : 114} />;
    }
    return <OfflineQrCodeSvg value={qrValue} size={compact ? 48 : 72} />;
  };

  return (
    <div style={{ maxWidth: 520, margin: "0 auto", paddingBottom: 40 }}>
      <header style={{ backgroundColor: "#1E3A8A", color: "white", padding: 16, textAlign: "center" }}>
        <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>台灣食安法食品標籤助手</h1>
        <p style={{ margin: "4px 0 0", fontSize: 12, opacity: 0.85 }}>多圖 AI 拍照建檔 ＋ 失水吸油精算 ＋ 簡單預算</p>
      </header>

      <div style={{ display: "flex", backgroundColor: "white", borderBottom: "1px solid #E5E7EB" }}>
        <button
          onClick={() => setActiveTab("scan")}
          style={{
            flex: 1, padding: "12px 6px", fontWeight: 700, fontSize: 12.5, border: "none",
            borderBottom: activeTab === "scan" ? "3px solid #1E3A8A" : "none",
            backgroundColor: activeTab === "scan" ? "#EFF6FF" : "white",
            color: activeTab === "scan" ? "#1E3A8A" : "#4B5563",
          }}
        >
          📷 1. 拍照建檔
        </button>
        <button
          onClick={() => setActiveTab("recipe")}
          style={{
            flex: 1, padding: "12px 6px", fontWeight: 700, fontSize: 12.5, border: "none",
            borderBottom: activeTab === "recipe" ? "3px solid #1E3A8A" : "none",
            backgroundColor: activeTab === "recipe" ? "#EFF6FF" : "white",
            color: activeTab === "recipe" ? "#1E3A8A" : "#4B5563",
          }}
        >
          🍲 2. 配方標籤
        </button>
        <button
          onClick={() => setActiveTab("budget")}
          style={{
            flex: 1, padding: "12px 6px", fontWeight: 700, fontSize: 12.5, border: "none",
            borderBottom: activeTab === "budget" ? "3px solid #1E3A8A" : "none",
            backgroundColor: activeTab === "budget" ? "#EFF6FF" : "white",
            color: activeTab === "budget" ? "#1E3A8A" : "#4B5563",
          }}
        >
          💰 3. 簡單預算
        </button>
        <button
          onClick={() => setActiveTab("compliance")}
          style={{
            flex: 1, padding: "12px 6px", fontWeight: 700, fontSize: 12.5, border: "none",
            borderBottom: activeTab === "compliance" ? "3px solid #1E3A8A" : "none",
            backgroundColor: activeTab === "compliance" ? "#EFF6FF" : "white",
            color: activeTab === "compliance" ? "#1E3A8A" : "#4B5563",
          }}
        >
          🚦 4. 法規檢核
        </button>
      </div>

      {/* ================= 畫面 1：多張照片 AI 拍照建檔 ================= */}
      {activeTab === "scan" && (
        <div style={{ padding: 16 }}>
          <div style={{ backgroundColor: "white", padding: 16, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", gap: 8 }}>
              <label style={{ flex: 1, backgroundColor: "#EFF6FF", color: "#1D4ED8", border: "1.5px dashed #3B82F6", textAlign: "center", padding: "12px 8px", borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                📷 拍攝一張加入 ({pendingPhotos.length}/4)
                <input type="file" accept="image/*" capture="environment" onChange={handleAddPhotos} disabled={scanning || pendingPhotos.length >= 4} style={{ display: "none" }} />
              </label>

              <label style={{ flex: 1, backgroundColor: "#F3F4F6", color: "#374151", border: "1.5px dashed #9CA3AF", textAlign: "center", padding: "12px 8px", borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                🖼️ 從相簿多選
                <input type="file" accept="image/*" multiple onChange={handleAddPhotos} disabled={scanning || pendingPhotos.length >= 4} style={{ display: "none" }} />
              </label>
            </div>

            {pendingPhotos.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                  {pendingPhotos.map((p, index) => (
                    <div key={p.id} style={{ position: "relative", border: "1px solid #D1D5DB", borderRadius: 8, overflow: "hidden", height: 76 }}>
                      <img src={p.previewUrl} alt={`照片 ${index + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      <button
                        onClick={() => removePhoto(p.id)}
                        style={{ position: "absolute", top: 2, right: 2, backgroundColor: "rgba(220,38,38,0.9)", color: "white", border: "none", borderRadius: "50%", width: 20, height: 20, fontSize: 11, fontWeight: 700 }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleStartAiScan}
                  disabled={scanning}
                  style={{ marginTop: 12, width: "100%", backgroundColor: scanning ? "#93C5FD" : "#2563EB", color: "white", padding: 13, borderRadius: 10, border: "none", fontWeight: 700, fontSize: 16, cursor: "pointer" }}
                >
                  {scanning ? `⏳ 正在合併辨識 ${pendingPhotos.length} 張照片...` : `🚀 開始 AI 合併辨識 (${pendingPhotos.length} 張照片)`}
                </button>
              </div>
            )}

            {scanSuccessMsg && (
              <div style={{ marginTop: 12, padding: 10, backgroundColor: "#ECFDF5", color: "#065F46", borderRadius: 8, fontSize: 13 }}>
                {scanSuccessMsg}
              </div>
            )}

            {warnings.length > 0 && (
              <div style={{ marginTop: 12, padding: 10, backgroundColor: "#FEF2F2", border: "1px solid #EF4444", color: "#991B1B", borderRadius: 8, fontSize: 13 }}>
                <strong>⚠️ AI 防呆異常提醒：</strong>
                <ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>
                  {warnings.map((w, idx) => <li key={idx}>{w}</li>)}
                </ul>
              </div>
            )}

            <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>調味料名稱（唯一鍵）</label>
                <input type="text" value={scanForm.name} onChange={(e) => setScanForm({ ...scanForm, name: e.target.value })} placeholder="例如：龜甲萬甘醇醬油" style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }} />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>法定展開成分</label>
                <textarea rows={2} value={scanForm.expandedIngredients} onChange={(e) => setScanForm({ ...scanForm, expandedIngredients: e.target.value })} placeholder="例如：水、非基因改造黃豆、小麥、食鹽..." style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }} />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>過敏原標記（頓號分隔）</label>
                <input type="text" value={allergenInput} onChange={(e) => setAllergenInput(e.target.value)} placeholder="例如：大豆、含麩質之穀物" style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }} />
              </div>

              <div style={{ fontSize: 13, fontWeight: 700, marginTop: 6, color: "#1E3A8A" }}>每 100 公克/毫升 營養數據核對：</div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {[
                  { key: "calories", label: "熱量 (kcal)" },
                  { key: "protein", label: "蛋白質 (g)" },
                  { key: "fat", label: "脂肪 (g)" },
                  { key: "saturatedFat", label: "飽和脂肪 (g)" },
                  { key: "transFat", label: "反式脂肪 (g)" },
                  { key: "carbohydrates", label: "碳水化合物 (g)" },
                  { key: "sugar", label: "糖 (g)" },
                  { key: "sodium", label: "鈉 (mg)" },
                ].map((f) => (
                  <div key={f.key}>
                    <label style={{ fontSize: 11, color: "#4B5563" }}>{f.label}</label>
                    <input
                      type="number"
                      step="0.1"
                      value={scanForm[f.key as keyof IngredientItem] as number}
                      onChange={(e) => setScanForm({ ...scanForm, [f.key]: parseFloat(e.target.value) || 0 })}
                      style={{ width: "100%", padding: 6, borderRadius: 6, border: warnings.length > 0 ? "1px solid #EF4444" : "1px solid #D1D5DB", boxSizing: "border-box" }}
                    />
                  </div>
                ))}
              </div>

              <button
                onClick={handleSaveCustomIngredient}
                style={{ marginTop: 12, backgroundColor: "#059669", color: "white", padding: 12, borderRadius: 8, border: "none", fontWeight: 700, fontSize: 15, cursor: "pointer" }}
              >
                💾 確認無誤，存入我的原料庫
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= 畫面 2：調理包計算與標籤預覽 ================= */}
      {activeTab === "recipe" && (
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ backgroundColor: "white", padding: 16, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <h2 style={{ margin: "0 0 12px", fontSize: 15, color: "#1E3A8A" }}>1. 產品規格與製程設定</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>產品名稱</label>
                <input type="text" value={productTitle} onChange={(e) => setProductTitle(e.target.value)} style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700 }}>整鍋過油用油種類</label>
                  <select value={cookingOilId} onChange={(e) => setCookingOilId(e.target.value)} style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", fontSize: 13 }}>
                    <option value="soy_oil">大豆沙拉油</option>
                    <option value="lard">精緻豬油</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700 }}>本包裝含份數</label>
                  <input type="number" value={servings} onChange={(e) => setServings(parseInt(e.target.value) || 1)} style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#1E3A8A" }}>煮熟後實際總淨重 (g)</label>
                <input
                  type="number"
                  value={actualCookedWeight ?? ""}
                  placeholder={`自動估算 ${labelResult.estimatedTotalCookedWeight} g`}
                  onChange={(e) => setActualCookedWeight(e.target.value === "" ? null : parseFloat(e.target.value) || 0)}
                  style={{ width: "100%", padding: 8, borderRadius: 6, border: "1.5px solid #2563EB", backgroundColor: "#EFF6FF", fontWeight: 700, boxSizing: "border-box" }}
                />
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700, cursor: "pointer", marginTop: 4 }}>
                <input type="checkbox" checked={showSolidWeight} onChange={(e) => setShowSolidWeight(e.target.checked)} style={{ width: 16, height: 16 }} />
                標籤顯示「固形物：{labelResult.finalSolidWeight} 公克」（由下方勾選自動加總）
              </label>
            </div>
          </div>

          <div style={{ backgroundColor: "white", padding: 16, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 15, color: "#1E3A8A" }}>2. 投入原料與烹調工藝</h2>
                <span style={{ fontSize: 11, color: "#6B7280" }}>選擇工藝自動帶入失水率、吸油率與固形物</span>
              </div>
              <button onClick={addRow} style={{ backgroundColor: "#2563EB", color: "white", border: "none", padding: "8px 12px", borderRadius: 6, fontSize: 12, fontWeight: 700 }}>
                + 新增原料
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {rows.map((r) => {
                const currentIng = ingredients.find((i) => i.id === r.ingredientId);
                const rowOil = Math.round(r.weight * (r.oilAbsorbRate / 100) * 10) / 10;
                const rowCooked = Math.round((r.weight * (1 - r.waterLossRate / 100) + rowOil) * 10) / 10;

                return (
                  <div
                    key={r.uid}
                    style={{ padding: 10, borderRadius: 8, border: "1px solid #E5E7EB", backgroundColor: currentIng?.isCustom ? "#FFFBEB" : "#F9FAFB" }}
                  >
                    <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                      <button
                        type="button"
                        onClick={() => openIngredientPicker(r.uid)}
                        style={{ flex: 2, padding: "8px 10px", borderRadius: 6, border: "1px solid #D1D5DB", backgroundColor: "white", textAlign: "left", fontSize: 13, fontWeight: 700, color: "#111827", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                      >
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {currentIng ? (currentIng.isCustom ? `★ ${currentIng.name}` : currentIng.name) : "請選擇原料"}
                        </span>
                        <span style={{ fontSize: 11, color: "#2563EB", marginLeft: 4 }}>🔍 切換</span>
                      </button>

                      <div style={{ display: "flex", alignItems: "center", flex: 1, gap: 4 }}>
                        <input
                          type="number"
                          value={r.weight}
                          onChange={(e) => setRows(rows.map((item) => (item.uid === r.uid ? { ...item, weight: parseFloat(e.target.value) || 0 } : item)))}
                          style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", fontSize: 13, textAlign: "right" }}
                        />
                        <span style={{ fontSize: 12, color: "#4B5563" }}>g</span>
                      </div>

                      <button onClick={() => removeRow(r.uid)} style={{ backgroundColor: "#FEE2E2", color: "#DC2626", border: "none", borderRadius: 6, padding: "0 10px", fontWeight: 700 }}>
                        ✕
                      </button>
                    </div>

                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <select
                        value={r.methodId}
                        onChange={(e) => handleMethodChange(r.uid, e.target.value)}
                        style={{ flex: 2, padding: "6px 8px", borderRadius: 6, border: "1px solid #CBD5E1", fontSize: 12, backgroundColor: "white" }}
                      >
                        {COOKING_METHODS.map((m) => (
                          <option key={m.id} value={m.id}>{m.label}</option>
                        ))}
                      </select>

                      <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600, color: "#374151", whiteSpace: "nowrap" }}>
                        <input
                          type="checkbox"
                          checked={r.isSolid}
                          onChange={(e) => setRows(rows.map((item) => (item.uid === r.uid ? { ...item, isSolid: e.target.checked } : item)))}
                        />
                        計入固形物
                      </label>
                    </div>

                    <div style={{ marginTop: 6, fontSize: 11, color: "#4B5563", display: "flex", justifyContent: "space-between" }}>
                      <span>失水 {r.waterLossRate}% | 吸油 {r.oilAbsorbRate}% {rowOil > 0 ? `(+${rowOil}g油)` : ""}</span>
                      <span style={{ fontWeight: 700, color: "#1E3A8A" }}>預估熟重：{rowCooked}g</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 12, padding: 10, backgroundColor: "#EFF6FF", borderRadius: 8, fontSize: 12, color: "#1E3A8A", lineHeight: 1.6 }}>
              <div><strong>📊 系統自動推算彙整：</strong></div>
              <div>• 總投入生重：{labelResult.totalRawWeight} g（含總吸油 +{labelResult.totalAbsorbedOilWeight} g）</div>
              <div>• 系統推算湯汁蒸發水分：<strong>{labelResult.autoEvapLoss} g</strong></div>
              <div>• 最終包裝總淨重：<strong>{labelResult.finalCookedWeight} g</strong> ｜ 預估固形物重：<strong>{labelResult.finalSolidWeight} g</strong></div>
            </div>
          </div>

          {/* 區塊 3：省空間貼紙樣式、公司 LOGO 與條碼設定 */}
          <div style={{ backgroundColor: "white", padding: 16, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <h2 style={{ margin: "0 0 10px", fontSize: 15, color: "#1E3A8A" }}>3. 貼紙樣式、LOGO 與條碼設定</h2>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 10 }}>
              {[
                { id: "split_compact", label: "雙欄緊湊 (省空間)" },
                { id: "small_horizontal", label: "橫式文字 (<100cm²)" },
                { id: "vertical_standard", label: "標準直式單欄" },
              ].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setLabelLayout(mode.id as typeof labelLayout)}
                  style={{
                    padding: "7px 4px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 700,
                    border: labelLayout === mode.id ? "1.5px solid #1E3A8A" : "1px solid #D1D5DB",
                    backgroundColor: labelLayout === mode.id ? "#EFF6FF" : "white",
                    color: labelLayout === mode.id ? "#1E3A8A" : "#4B5563",
                    cursor: "pointer",
                  }}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "8px 10px", backgroundColor: "#F9FAFB", borderRadius: 8, border: "1px solid #E5E7EB", marginBottom: 10, flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: 6 }}>
                <label style={{ backgroundColor: "#1E3A8A", color: "white", padding: "6px 10px", borderRadius: 6, fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>
                  📷 拍照 LOGO
                  <input type="file" accept="image/*" capture="environment" onChange={handleUploadLogo} style={{ display: "none" }} />
                </label>
                <label style={{ backgroundColor: "#EFF6FF", color: "#1E3A8A", border: "1px solid #93C5FD", padding: "6px 10px", borderRadius: 6, fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>
                  🖼️ 選相簿
                  <input type="file" accept="image/*" onChange={handleUploadLogo} style={{ display: "none" }} />
                </label>
              </div>

              {companyLogo ? (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 11, color: "#4B5563" }}>高度:</span>
                  <input
                    type="range"
                    min={18}
                    max={85}
                    value={logoHeight}
                    onChange={(e) => setLogoHeight(Number(e.target.value))}
                    style={{ width: 65 }}
                  />
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    style={{ backgroundColor: "#FEE2E2", color: "#DC2626", border: "none", borderRadius: 4, padding: "3px 6px", fontSize: 11, fontWeight: 700 }}
                  >
                    移除
                  </button>
                </div>
              ) : (
                <span style={{ fontSize: 11, color: "#6B7280" }}>支援透明背景 PNG，自動記憶於手機</span>
              )}
            </div>

            <div style={{ padding: "8px 10px", backgroundColor: "#F9FAFB", borderRadius: 8, border: "1px solid #E5E7EB", marginBottom: 12 }}>
              <div style={{ display: "flex", gap: 6, marginBottom: codeType === "none" ? 0 : 8 }}>
                {[
                  { id: "barcode", label: "📊 國際條碼 (EAN-13)" },
                  { id: "qrcode", label: "📱 網址 QR Code" },
                  { id: "none", label: "不顯示條碼" },
                ].map((ct) => (
                  <button
                    key={ct.id}
                    type="button"
                    onClick={() => setCodeType(ct.id as typeof codeType)}
                    style={{
                      flex: 1,
                      padding: "6px 4px",
                      borderRadius: 6,
                      fontSize: 11,
                      fontWeight: 700,
                      border: codeType === ct.id ? "1.5px solid #059669" : "1px solid #D1D5DB",
                      backgroundColor: codeType === ct.id ? "#ECFDF5" : "white",
                      color: codeType === ct.id ? "#065F46" : "#4B5563",
                      cursor: "pointer",
                    }}
                  >
                    {ct.label}
                  </button>
                ))}
              </div>

              {codeType === "barcode" && (
                <div>
                  <input
                    type="text"
                    value={barcodeValue}
                    onChange={(e) => setBarcodeValue(e.target.value)}
                    placeholder="輸入 12 或 13 碼數字（例：471000000001）"
                    style={{ width: "100%", padding: "6px 8px", borderRadius: 6, border: "1px solid #D1D5DB", fontSize: 12, boxSizing: "border-box" }}
                  />
                  <div style={{ fontSize: 10, color: "#6B7280", marginTop: 3 }}>輸入 12 碼將自動計算第 13 碼官方檢核碼</div>
                </div>
              )}

              {codeType === "qrcode" && (
                <input
                  type="text"
                  value={qrValue}
                  onChange={(e) => setQrValue(e.target.value)}
                  placeholder="輸入官網、LINE 官方帳號或溯源網址（例：https://...）"
                  style={{ width: "100%", padding: "6px 8px", borderRadius: 6, border: "1px solid #D1D5DB", fontSize: 12, boxSizing: "border-box" }}
                />
              )}
            </div>

            {labelResult.kcalWarn && (
              <div style={{ marginBottom: 10, padding: 8, backgroundColor: "#FEF2F2", color: "#DC2626", fontSize: 12, borderRadius: 6 }}>
                {labelResult.kcalWarn}
              </div>
            )}

            {/* 標籤即時預覽區 */}
            <div style={{ border: "2px solid black", padding: 10, backgroundColor: "white", color: "black" }}>
              {labelLayout === "split_compact" && (
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.05fr) minmax(0, 1fr)", gap: 6, alignItems: "stretch" }}>
                  <div style={{ fontSize: 10, lineHeight: 1.35, display: "flex", flexDirection: "column", justifyContent: "space-between", minWidth: 0 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 11.5, marginBottom: 3 }}>{productTitle}</div>
                      <div style={{ marginBottom: 2 }}>
                        <strong>內容物：</strong>{labelResult.ingredientListText}
                      </div>
                      <div style={{ marginBottom: 2 }}>
                        <strong>淨重：</strong>{labelResult.finalCookedWeight}公克
                        {showSolidWeight && `（固形物：${labelResult.finalSolidWeight}公克）`}
                      </div>
                      <div style={{ marginBottom: 4 }}>
                        <strong>過敏原：</strong>{labelResult.allergensText}
                      </div>
                    </div>

                    {(codeType !== "none" || companyLogo) && (
                      <div style={{ marginTop: 4, display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 4, width: "100%", minWidth: 0 }}>
                        {codeType !== "none" && <div style={{ flexShrink: 0 }}>{renderCodeGraphic(true)}</div>}
                        {companyLogo && (
                          <div style={{ flex: 1, minWidth: 0, display: "flex", justifyContent: "flex-end", alignItems: "flex-end" }}>
                            <img
                              src={companyLogo}
                              alt="公司 LOGO"
                              style={{ height: logoHeight, maxWidth: "100%", width: "auto", objectFit: "contain", display: "block" }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div style={{ minWidth: 0 }}>{renderNutritionTable(true)}</div>
                </div>
              )}

              {labelLayout === "small_horizontal" && (
                <div style={{ fontSize: 10.5, lineHeight: 1.4 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, marginBottom: 4 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      {companyLogo && <img src={companyLogo} alt="公司 LOGO" style={{ height: logoHeight, width: "auto", objectFit: "contain" }} />}
                      <strong style={{ fontSize: 12 }}>{productTitle}</strong>
                    </div>
                    {codeType !== "none" && <div>{renderCodeGraphic(true)}</div>}
                  </div>
                  <div><strong>內容物：</strong>{labelResult.ingredientListText}</div>
                  <div>
                    <strong>淨重：</strong>{labelResult.finalCookedWeight}公克
                    {showSolidWeight && `（固形物：${labelResult.finalSolidWeight}公克）`}
                  </div>
                  <div><strong>過敏原資訊：</strong>{labelResult.allergensText}</div>
                  <div style={{ marginTop: 4, paddingTop: 4, borderTop: "1px solid black" }}>
                    <strong>營養標示：</strong>
                    每一份量{servingWeight}公克，本包裝含{servings}份。每份（每100公克）：熱量
                    {formatTwNutrient(labelResult.perServ.cal, "cal")}大卡（{formatTwNutrient(labelResult.per100.cal, "cal")}大卡）、蛋白質
                    {formatTwNutrient(labelResult.perServ.pro, "macro")}公克（{formatTwNutrient(labelResult.per100.pro, "macro")}公克）、脂肪
                    {formatTwNutrient(labelResult.perServ.fat, "macro")}公克（{formatTwNutrient(labelResult.per100.fat, "macro")}公克）、飽和脂肪
                    {formatTwNutrient(labelResult.perServ.sat, "macro")}公克（{formatTwNutrient(labelResult.per100.sat, "macro")}公克）、反式脂肪
                    {formatTwNutrient(labelResult.perServ.trans, "trans")}公克（{formatTwNutrient(labelResult.per100.trans, "trans")}公克）、碳水化合物
                    {formatTwNutrient(labelResult.perServ.carb, "macro")}公克（{formatTwNutrient(labelResult.per100.carb, "macro")}公克）、糖
                    {formatTwNutrient(labelResult.perServ.sug, "macro")}公克（{formatTwNutrient(labelResult.per100.sug, "macro")}公克）、鈉
                    {formatTwNutrient(labelResult.perServ.sod, "sodium")}毫克（{formatTwNutrient(labelResult.per100.sod, "sodium")}毫克）。
                  </div>
                </div>
              )}

              {labelLayout === "vertical_standard" && (
                <div style={{ fontSize: 12, lineHeight: 1.5 }}>
                  {companyLogo && (
                    <div style={{ marginBottom: 6 }}>
                      <img src={companyLogo} alt="公司 LOGO" style={{ height: logoHeight + 6, width: "auto", objectFit: "contain", display: "block" }} />
                    </div>
                  )}
                  <div><strong>品名：</strong>{productTitle}</div>
                  <div><strong>內容物：</strong>{labelResult.ingredientListText}</div>
                  <div>
                    <strong>淨重：</strong>{labelResult.finalCookedWeight} 公克
                    {showSolidWeight && `（固形物：${labelResult.finalSolidWeight} 公克）`}
                  </div>
                  <div style={{ marginBottom: 8 }}><strong>過敏原資訊：</strong>{labelResult.allergensText}</div>
                  {renderNutritionTable(false)}
                  {codeType !== "none" && <div style={{ marginTop: 8, textAlign: "center" }}>{renderCodeGraphic(false)}</div>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= 畫面 3：簡單預算（批次採購單價模型，免算人工水電） ================= */}
      {activeTab === "budget" && (
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ backgroundColor: "white", padding: 16, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <h2 style={{ margin: 0, fontSize: 15, color: "#1E3A8A" }}>簡單預算總覽（免算人工水電）</h2>
              <span style={{ fontSize: 11, backgroundColor: "#ECFDF5", color: "#065F46", padding: "3px 8px", borderRadius: 999, fontWeight: 700 }}>
                僅計食材＋包材
              </span>
            </div>
            <p style={{ margin: "0 0 12px", fontSize: 12, color: "#6B7280" }}>
              適合店面現拿或前期快速試算底線；人工與水電預設不列入，支援批次買入價/數量與每包額外耗材。
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div>
                <label style={{ fontSize: 11, color: "#4B5563" }}>整鍋產出包數</label>
                <input
                  type="number"
                  min={1}
                  value={batchPacks}
                  onChange={(e) => {
                    const nextPacks = Math.max(1, parseInt(e.target.value, 10) || 1);
                    setBatchPacks(nextPacks);
                    persistBudgetMeta(nextPacks, sellingPricePerPack);
                  }}
                  style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#4B5563" }}>售價 (元/包)</label>
                <input
                  type="number"
                  value={sellingPricePerPack}
                  onChange={(e) => {
                    const nextPrice = Math.max(0, parseFloat(e.target.value) || 0);
                    setSellingPricePerPack(nextPrice);
                    persistBudgetMeta(batchPacks, nextPrice);
                  }}
                  style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                />
              </div>
            </div>

            <div style={{ marginTop: 12, padding: 12, borderRadius: 8, backgroundColor: "#EFF6FF", fontSize: 13, color: "#1E3A8A", lineHeight: 1.75 }}>
              <div>整鍋食材成本：<strong>${totalBatchIngredientCost.toFixed(1)}</strong> 元（單包 <strong>${ingredientCostPerPack.toFixed(1)}</strong> 元）</div>
              <div>單包包材成本：<strong>${packagingCostPerPack.toFixed(2)}</strong> 元（含每份額外多用 <strong>${extraPackagingCostPerPack.toFixed(2)}</strong> 元）</div>
              <div>單包直接成本（未含人工水電）：<strong>${directCostPerPack.toFixed(2)}</strong> 元</div>
              <div>
                單包毛利空間：<strong>${grossProfitPerPack.toFixed(1)}</strong> 元（<strong>{grossMarginPct.toFixed(1)}%</strong>）
              </div>
            </div>
          </div>

          {/* 食材批次採購 */}
          <div style={{ backgroundColor: "white", padding: 16, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 14, color: "#1E3A8A" }}>🥩 食材批次採購單價</h3>
              <button
                type="button"
                onClick={() => {
                  const synced: PurchaseBatch[] = rows.map((r) => {
                    const existing = ingredientBatches.find((b) => b.linkedIngredientId === r.ingredientId);
                    const ing = ingredients.find((i) => i.id === r.ingredientId);
                    if (existing) {
                      return { ...existing, name: ing?.name || existing.name, qtyPerPack: r.weight };
                    }
                    return {
                      id: `batch_${r.ingredientId}_${Date.now()}`,
                      kind: "ingredient",
                      name: ing?.name || r.ingredientId,
                      linkedIngredientId: r.ingredientId,
                      buyPrice: 0,
                      buyQty: 1000,
                      buyUnit: "g",
                      qtyPerPack: r.weight,
                      extraQtyPerPack: 0,
                      lossRatePct: 0,
                    };
                  });
                  persistBatches([...synced, ...packagingBatches]);
                }}
                style={{ backgroundColor: "#EFF6FF", color: "#1D4ED8", border: "1px solid #93C5FD", borderRadius: 6, padding: "4px 8px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
              >
                ↻ 同步配方食材
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {ingredientBatches.map((b) => {
                const unitCost = getBatchUnitCost(b);
                const costPerPack = getBatchCostPerPack(b);
                return (
                  <div key={b.id} style={{ padding: 10, borderRadius: 8, border: "1px solid #E5E7EB", backgroundColor: "#F9FAFB", fontSize: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <strong style={{ fontSize: 13, color: "#111827" }}>{b.name}</strong>
                      <span style={{ color: "#1E3A8A", fontWeight: 700 }}>
                        單價 ${unitCost.toFixed(3)}/{b.buyUnit}｜單包 ${costPerPack.toFixed(2)}
                      </span>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                      <div>
                        <label style={{ fontSize: 10.5, color: "#6B7280" }}>買入總價 (NT$)</label>
                        <input
                          type="number"
                          value={b.buyPrice}
                          onChange={(e) =>
                            persistBatches(
                              purchaseBatches.map((x) => (x.id === b.id ? { ...x, buyPrice: Math.max(0, parseFloat(e.target.value) || 0) } : x))
                            )
                          }
                          style={{ width: "100%", padding: 6, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 10.5, color: "#6B7280" }}>買入數量 ({b.buyUnit})</label>
                        <input
                          type="number"
                          value={b.buyQty}
                          onChange={(e) =>
                            persistBatches(
                              purchaseBatches.map((x) => (x.id === b.id ? { ...x, buyQty: Math.max(0.01, parseFloat(e.target.value) || 0) } : x))
                            )
                          }
                          style={{ width: "100%", padding: 6, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 10.5, color: "#6B7280" }}>每包用量 ({b.buyUnit})</label>
                        <input
                          type="number"
                          value={b.qtyPerPack}
                          onChange={(e) =>
                            persistBatches(
                              purchaseBatches.map((x) => (x.id === b.id ? { ...x, qtyPerPack: Math.max(0, parseFloat(e.target.value) || 0) } : x))
                            )
                          }
                          style={{ width: "100%", padding: 6, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 包材批次採購（含每包額外用量與損耗係數） */}
          <div style={{ backgroundColor: "white", padding: 16, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <h3 style={{ margin: "0 0 10px", fontSize: 14, color: "#1E3A8A" }}>📦 包材批次採購（支援額外用量／損耗）</h3>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 12 }}>
              {packagingBatches.map((b) => {
                const unitCost = getBatchUnitCost(b);
                const costPerPack = getBatchCostPerPack(b);
                return (
                  <div key={b.id} style={{ padding: 10, borderRadius: 8, border: "1px solid #E5E7EB", backgroundColor: "#F9FAFB", fontSize: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <strong style={{ fontSize: 13, color: "#111827" }}>{b.name}</strong>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
<span style={{ color: "#065F46", fontWeight: 700 }}>
                          ${unitCost.toFixed(2)}/{b.buyUnit}｜用量 {(b.qtyPerPack + b.extraQtyPerPack).toFixed(1)}{b.buyUnit}｜單包 ${costPerPack.toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => persistBatches(purchaseBatches.filter((x) => x.id !== b.id))}
                          style={{ backgroundColor: "#FEE2E2", color: "#DC2626", border: "none", borderRadius: 4, padding: "2px 6px", fontSize: 11, fontWeight: 700 }}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
                      <div>
                        <label style={{ fontSize: 10.5, color: "#6B7280" }}>買入價 (NT$)</label>
                        <input
                          type="number"
                          value={b.buyPrice}
                          onChange={(e) =>
                            persistBatches(
                              purchaseBatches.map((x) => (x.id === b.id ? { ...x, buyPrice: Math.max(0, parseFloat(e.target.value) || 0) } : x))
                            )
                          }
                          style={{ width: "100%", padding: 6, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 10.5, color: "#6B7280" }}>買入量 ({b.buyUnit})</label>
                        <input
                          type="number"
                          value={b.buyQty}
                          onChange={(e) =>
                            persistBatches(
                              purchaseBatches.map((x) => (x.id === b.id ? { ...x, buyQty: Math.max(0.01, parseFloat(e.target.value) || 0) } : x))
                            )
                          }
                          style={{ width: "100%", padding: 6, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 10.5, color: "#6B7280" }}>每包額外 +{b.buyUnit}</label>
                        <input
                          type="number"
                          step="0.5"
                          value={b.extraQtyPerPack}
                          onChange={(e) =>
                            persistBatches(
                              purchaseBatches.map((x) => (x.id === b.id ? { ...x, extraQtyPerPack: Math.max(0, parseFloat(e.target.value) || 0) } : x))
                            )
                          }
                          style={{ width: "100%", padding: 6, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 10.5, color: "#6B7280" }}>損耗係數 (%)</label>
                        <input
                          type="number"
                          value={b.lossRatePct}
                          onChange={(e) =>
                            persistBatches(
                              purchaseBatches.map((x) => (x.id === b.id ? { ...x, lossRatePct: Math.max(0, parseFloat(e.target.value) || 0) } : x))
                            )
                          }
                          style={{ width: "100%", padding: 6, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                        />
                      </div>
                    </div>
                        <label style={{ fontSize: 10.5, color: "#6B7280" }}>每包額外 +{b.buyUnit}</label>
                        <input
                          type="number"
                          step="0.5"
                          value={b.extraQtyPerPack}
                          onChange={(e) =>
                            persistBatches(
                              purchaseBatches.map((x) => (x.id === b.id ? { ...x, extraQtyPerPack: Math.max(0, parseFloat(e.target.value) || 0) } : x))
                            )
                          }
                          style={{ width: "100%", padding: 6, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 10.5, color: "#6B7280" }}>損耗係數 (%)</label>
                        <input
                          type="number"
                          value={b.lossRatePct}
                          onChange={(e) =>
                            persistBatches(
                              purchaseBatches.map((x) => (x.id === b.id ? { ...x, lossRatePct: Math.max(0, parseFloat(e.target.value) || 0) } : x))
                            )
                          }
                          style={{ width: "100%", padding: 6, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.8fr 0.9fr 0.9fr 1fr auto", gap: 6, alignItems: "end" }}>
              <div>
                <label style={{ fontSize: 10.5, color: "#6B7280" }}>新增包材名稱</label>
                <input
                  type="text"
                  value={newPkgName}
                  onChange={(e) => setNewPkgName(e.target.value)}
                  placeholder="例：封口貼紙"
                  style={{ width: "100%", padding: 6, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box", fontSize: 12 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 10.5, color: "#6B7280" }}>買入價</label>
                <input
                  type="number"
                  value={newPkgPrice}
                  onChange={(e) => setNewPkgPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                  style={{ width: "100%", padding: 6, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box", fontSize: 12 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 10.5, color: "#6B7280" }}>數量</label>
                <input
                  type="number"
                  value={newPkgQty}
                  onChange={(e) => setNewPkgQty(Math.max(1, parseFloat(e.target.value) || 1))}
                  style={{ width: "100%", padding: 6, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box", fontSize: 12 }}
                />
              </div>
              <div>
<div>
                <label style={{ fontSize: 10.5, color: "#6B7280" }}>每份用量</label>
                <input
                  type="number"
                  step="0.5"
                  value={newPkgQtyPerPack}
                  onChange={(e) => setNewPkgQtyPerPack(Math.max(0, parseFloat(e.target.value) || 0))}
                  style={{ width: "100%", padding: 6, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box", fontSize: 12 }}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!newPkgName.trim()) return;
                  persistBatches([
                    ...purchaseBatches,
                    {
                      id: `pkg_${Date.now()}`,
                      kind: "packaging",
                      name: newPkgName.trim(),
                      buyPrice: newPkgPrice,
                      buyQty: newPkgQty,
                      buyUnit: newPkgUnit,
                      qtyPerPack: newPkgQtyPerPack,
                      extraQtyPerPack: 0,
                      lossRatePct: 0,
                    },
                  ]);
                  setNewPkgName("");
                  setNewPkgQtyPerPack(1);
                }}
                style={{ backgroundColor: "#059669", color: "white", border: "none", borderRadius: 6, padding: "7px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
              >
                + 加入
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= 畫面 4：紅綠燈法規檢核面板 ================= */}
      {activeTab === "compliance" && (
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ backgroundColor: "white", padding: 16, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h2 style={{ margin: 0, fontSize: 15, color: "#1E3A8A" }}>食安法紅綠燈防呆檢核</h2>
              <span style={{ fontSize: 12, fontWeight: 700, color: anomalyCount > 0 ? "#DC2626" : "#15803D" }}>
                {anomalyCount > 0 ? `🔴 ${anomalyCount} 項異常` : "🟢 全部合規"}
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {complianceChecks.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: 12,
                    borderRadius: 8,
                    border: item.ok ? "1px solid #BBF7D0" : "1px solid #FECACA",
                    backgroundColor: item.ok ? "#F0FDF4" : "#FEF2F2",
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 13, color: item.ok ? "#166534" : "#991B1B" }}>
                    {item.ok ? "🟢" : "🔴"} {item.title}
                  </div>
                  <div style={{ fontSize: 12, color: "#374151", marginTop: 2 }}>標準：{item.rule}</div>
                  <div style={{ fontSize: 11, color: "#6B7280", marginTop: 2 }}>{item.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= LOGO 拍攝裁剪彈窗 ================= */}
      {logoCropSrc && (
        <div
          style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.75)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
        >
          <div style={{ backgroundColor: "white", width: "100%", maxWidth: 440, borderRadius: 16, padding: 16, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 16, color: "#1E3A8A" }}>✂️ 裁剪公司 LOGO 範圍</strong>
              <button onClick={() => setLogoCropSrc(null)} style={{ backgroundColor: "#F3F4F6", border: "none", borderRadius: 6, padding: "4px 10px", fontWeight: 700 }}>
                取消
              </button>
            </div>

            <div style={{ width: "100%", backgroundColor: "#111827", borderRadius: 8, padding: 6, marginBottom: 12, textAlign: "center", boxSizing: "border-box" }}>
              <div style={{ position: "relative", display: "inline-block", overflow: "hidden", verticalAlign: "top" }}>
                <img src={logoCropSrc} alt="裁剪預覽" style={{ maxWidth: "100%", maxHeight: 240, width: "auto", height: "auto", display: "block" }} />
                <div
                  style={{
                    position: "absolute",
                    left: `${cropBox.left}%`,
                    right: `${cropBox.right}%`,
                    top: `${cropBox.top}%`,
                    bottom: `${cropBox.bottom}%`,
                    border: "2px solid #10B981",
                    boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.58)",
                    pointerEvents: "none",
                  }}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 12, marginBottom: 10 }}>
              <div>
                <label>左邊界：{cropBox.left}%</label>
                <input type="range" min={0} max={80 - cropBox.right} value={cropBox.left} onChange={(e) => setCropBox({ ...cropBox, left: Number(e.target.value) })} style={{ width: "100%" }} />
              </div>
              <div>
                <label>右邊界：{cropBox.right}%</label>
                <input type="range" min={0} max={80 - cropBox.left} value={cropBox.right} onChange={(e) => setCropBox({ ...cropBox, right: Number(e.target.value) })} style={{ width: "100%" }} />
              </div>
              <div>
                <label>上邊界：{cropBox.top}%</label>
                <input type="range" min={0} max={80 - cropBox.bottom} value={cropBox.top} onChange={(e) => setCropBox({ ...cropBox, top: Number(e.target.value) })} style={{ width: "100%" }} />
              </div>
              <div>
                <label>下邊界：{cropBox.bottom}%</label>
                <input type="range" min={0} max={80 - cropBox.top} value={cropBox.bottom} onChange={(e) => setCropBox({ ...cropBox, bottom: Number(e.target.value) })} style={{ width: "100%" }} />
              </div>
            </div>

            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 700, color: "#065F46", backgroundColor: "#ECFDF5", padding: "8px 10px", borderRadius: 8, marginBottom: 12, cursor: "pointer" }}>
              <input type="checkbox" checked={logoAutoClean} onChange={(e) => setLogoAutoClean(e.target.checked)} />
              自動白底去背並轉純黑銳利化（適合相機翻拍紙本/名片 LOGO）
            </label>

            <button
              type="button"
              onClick={handleConfirmLogoCrop}
              style={{ width: "100%", backgroundColor: "#059669", color: "white", border: "none", borderRadius: 8, padding: 12, fontSize: 15, fontWeight: 700, cursor: "pointer" }}
            >
              ✅ 確認裁剪並套用 LOGO
            </button>
          </div>
        </div>
      )}

      {/* ================= 原料搜尋選擇彈窗 ================= */}
      {pickerOpen && (
        <div
          style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.55)", zIndex: 50, display: "flex", alignItems: "flex-end", justifyContent: "center" }}
          onClick={() => setPickerOpen(false)}
        >
          <div
            style={{ backgroundColor: "white", width: "100%", maxWidth: 520, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16, maxHeight: "82vh", display: "flex", flexDirection: "column" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 16, color: "#1E3A8A" }}>選擇原料 / AI 自訂調味料</strong>
              <button onClick={() => setPickerOpen(false)} style={{ backgroundColor: "#F3F4F6", border: "none", borderRadius: 6, padding: "4px 10px", fontWeight: 700 }}>
                關閉
              </button>
            </div>

            <input
              type="text"
              autoFocus
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="🔍 輸入關鍵字搜尋（例如：豬五花、醬油、洋蔥）..."
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1.5px solid #2563EB", fontSize: 14, marginBottom: 8, boxSizing: "border-box" }}
            />

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, marginBottom: 10, padding: "6px 10px", backgroundColor: "#F0FDF4", borderRadius: 8, border: "1px solid #BBF7D0", flexWrap: "wrap" }}>
              <span style={{ fontSize: 11, color: "#166534", fontWeight: 600 }}>
                {tfdaCount > 0 ? `✅ 已載入食藥署 ${tfdaCount} 筆食材` : "尚未載入食藥署食材庫"}
              </span>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  onClick={handleSyncTfdaDatabase}
                  disabled={tfdaLoading}
                  style={{ backgroundColor: "#15803D", color: "white", border: "none", borderRadius: 6, padding: "5px 8px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
                >
                  {tfdaLoading ? "⏳ 載入中..." : "⚡ 載入精選庫"}
                </button>
                <label style={{ backgroundColor: "#0284C7", color: "white", borderRadius: 6, padding: "5px 8px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                  📂 匯入官方JSON(2200筆)
                  <input type="file" accept=".json,application/json" onChange={handleImportGovFile} disabled={tfdaLoading} style={{ display: "none" }} />
                </label>
              </div>
            </div>

            <div style={{ overflowY: "auto", display: "flex", flexDirection: "column", gap: 6 }}>
              {filteredCustom.length > 0 && (
                <>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#B45309", marginTop: 4 }}>
                    ★ AI 拍照建檔 / 我的自訂調味料 ({filteredCustom.length})
                  </div>
                  {filteredCustom.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSelectIngredient(item.id)}
                      style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #FDE68A", backgroundColor: "#FFFBEB", textAlign: "left", cursor: "pointer" }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 14, color: "#92400E" }}>★ {item.name}</div>
                      <div style={{ fontSize: 11, color: "#78350F", marginTop: 2 }}>
                        熱量 {item.calories} kcal | 鈉 {item.sodium} mg / 100g
                      </div>
                    </button>
                  ))}
                </>
              )}

              <div style={{ fontSize: 12, fontWeight: 700, color: "#4B5563", marginTop: 6 }}>
                📦 食材資料庫 ({filteredDefault.length} 筆{filteredDefault.length > 60 ? "，顯示前 60 筆" : ""})
              </div>
              {filteredDefault.slice(0, 60).map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSelectIngredient(item.id)}
                  style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #E5E7EB", backgroundColor: "white", textAlign: "left", cursor: "pointer" }}
                >
                  <div style={{ fontWeight: 700, fontSize: 14, color: "#111827" }}>{item.name}</div>
                  <div style={{ fontSize: 11, color: "#6B7280", marginTop: 2 }}>
                    熱量 {item.calories} kcal | 鈉 {item.sodium} mg / 100g
                  </div>
                </button>
              ))}

              {filteredCustom.length === 0 && filteredDefault.length === 0 && (
                <div style={{ textAlign: "center", padding: 20, color: "#6B7280", fontSize: 13 }}>
                  找不到符合「{searchKeyword}」的原料，可先至「AI 拍照建檔」新增
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
