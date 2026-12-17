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
}

interface RecipeRow {
  uid: string;
  ingredientId: string;
  weight: number;
}

// 內建基礎食材庫（方便開機直接測試紅燒牛腩調理包）
const DEFAULT_INGREDIENTS: IngredientItem[] = [
  {
    id: "water",
    name: "水",
    expandedIngredients: "水",
    allergens: [],
    calories: 0,
    protein: 0,
    fat: 0,
    saturatedFat: 0,
    transFat: 0,
    carbohydrates: 0,
    sugar: 0,
    sodium: 0,
  },
  {
    id: "beef_rib",
    name: "牛肋條",
    expandedIngredients: "牛肉",
    allergens: [],
    calories: 295,
    protein: 17.5,
    fat: 24.5,
    saturatedFat: 10.2,
    transFat: 0.8,
    carbohydrates: 0,
    sugar: 0,
    sodium: 55,
  },
  {
    id: "radish",
    name: "白蘿蔔",
    expandedIngredients: "白蘿蔔",
    allergens: [],
    calories: 16,
    protein: 0.6,
    fat: 0.1,
    saturatedFat: 0,
    transFat: 0,
    carbohydrates: 3.6,
    sugar: 1.8,
    sodium: 38,
  },
  {
    id: "carrot",
    name: "紅蘿蔔",
    expandedIngredients: "紅蘿蔔",
    allergens: [],
    calories: 37,
    protein: 1.0,
    fat: 0.2,
    saturatedFat: 0,
    transFat: 0,
    carbohydrates: 8.5,
    sugar: 4.8,
    sodium: 56,
  },
  {
    id: "soy_sauce",
    name: "純釀造醬油(預設)",
    expandedIngredients: "醬油(水、非基因改造黃豆、小麥、食鹽、砂糖)",
    allergens: ["大豆", "含麩質之穀物"],
    calories: 68,
    protein: 7.2,
    fat: 0,
    saturatedFat: 0,
    transFat: 0,
    carbohydrates: 9.8,
    sugar: 4.5,
    sodium: 5200,
  },
  {
    id: "rock_sugar",
    name: "冰糖",
    expandedIngredients: "冰糖",
    allergens: [],
    calories: 387,
    protein: 0,
    fat: 0,
    saturatedFat: 0,
    transFat: 0,
    carbohydrates: 99.8,
    sugar: 99.8,
    sodium: 0,
  },
  {
    id: "soy_oil",
    name: "大豆沙拉油",
    expandedIngredients: "大豆沙拉油",
    allergens: [],
    calories: 884,
    protein: 0,
    fat: 100,
    saturatedFat: 15.6,
    transFat: 0.5,
    carbohydrates: 0,
    sugar: 0,
    sodium: 0,
  },
  {
    id: "ginger",
    name: "老薑",
    expandedIngredients: "薑",
    allergens: [],
    calories: 38,
    protein: 1.3,
    fat: 0.3,
    saturatedFat: 0.1,
    transFat: 0,
    carbohydrates: 8.4,
    sugar: 1.2,
    sodium: 8,
  },
];

// 手機圖片前端自動壓縮（縮放至最大寬度 1024px，加快上傳與提高 AI 辨識穩定度）
async function compressImage(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const maxWidth = 1024;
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
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("圖片壓縮失敗"));
        },
        "image/jpeg",
        0.85
      );
    };
    img.onerror = (err) => reject(err);
  });
}

// 台灣衛福部法定零值修約與四捨五入規則
function formatTwNutrient(val: number, type: "cal" | "macro" | "trans" | "sodium"): string {
  if (type === "cal") {
    return val <= 4 ? "0" : Math.round(val).toString();
  }
  if (type === "trans") {
    return val <= 0.3 ? "0" : (Math.round(val * 10) / 10).toFixed(1);
  }
  if (type === "sodium") {
    return val <= 5 ? "0" : Math.round(val).toString();
  }
  return val <= 0.5 ? "0" : (Math.round(val * 10) / 10).toFixed(1);
}

export default function FoodLabelMobileApp() {
  const [activeTab, setActiveTab] = useState<"scan" | "recipe">("scan");
  const [ingredients, setIngredients] = useState<IngredientItem[]>(DEFAULT_INGREDIENTS);

  // 讀取手機本機儲存的自訂調味料
  useEffect(() => {
    const saved = localStorage.getItem("custom_ingredients_v1");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setIngredients([...DEFAULT_INGREDIENTS, ...parsed]);
      } catch {
        // ignore
      }
    }
  }, []);

  // ================= 分頁 1：AI 拍照建檔狀態 =================
  const [scanning, setScanning] = useState(false);
  const [previewImg, setPreviewImg] = useState<string | null>(null);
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

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanning(true);
    setWarnings([]);
    setScanSuccessMsg("");
    setPreviewImg(URL.createObjectURL(file));

    try {
      const compressedBlob = await compressImage(file);
      const formData = new FormData();
      formData.append("image", compressedBlob, "seasoning.jpg");

      const res = await fetch("/api/ingredients/scan", {
        method: "POST",
        body: formData,
      });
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
          `✅ AI 辨識完成！（基準：${
            d.conversionInfo.detectedBasis === "PER_SERVING_ONLY"
              ? `已自動將每份 ${d.conversionInfo.servingWeightGrams}g 換算為每 100g`
              : "每 100g/ml"
          }）請核對下方數據後按儲存。`
        );
      }
    } catch (err) {
      alert("連線發生錯誤，請確認網路或 API Key 設定");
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
      allergens: allergenInput
        .split(/[、,，]/)
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const customOnly = ingredients.filter((i) => i.isCustom);
    const updatedCustom = [finalItem, ...customOnly];
    localStorage.setItem("custom_ingredients_v1", JSON.stringify(updatedCustom));
    setIngredients([...DEFAULT_INGREDIENTS, ...updatedCustom]);

    alert(`🎉 已將「${finalItem.name}」加入私有原料庫！現在可切換至「配方計算」選用。`);
    setActiveTab("recipe");
  };

  // ================= 分頁 2：調理包配方計算狀態 =================
  const [productTitle, setProductTitle] = useState("古早味紅燒牛腩調理包");
  const [cookedWeight, setCookedWeight] = useState<number>(450); // 煮熟後成品淨重(g)
  const [solidWeight, setSolidWeight] = useState<number>(200); // 固形物重(g)
  const [servings, setServings] = useState<number>(1);
  const [oilAbsorbRate, setOilAbsorbRate] = useState<number>(3); // 肉類過油吸油率(%)
  const [oilTargetId, setOilTargetId] = useState<string>("beef_rib"); // 過油食材

  const [rows, setRows] = useState<RecipeRow[]>([
    { uid: "1", ingredientId: "water", weight: 240 },
    { uid: "2", ingredientId: "beef_rib", weight: 180 },
    { uid: "3", ingredientId: "radish", weight: 80 },
    { uid: "4", ingredientId: "carrot", weight: 40 },
    { uid: "5", ingredientId: "soy_sauce", weight: 35 },
    { uid: "6", ingredientId: "rock_sugar", weight: 12 },
    { uid: "7", ingredientId: "ginger", weight: 5 },
  ]);

  const addRow = () => {
    setRows([...rows, { uid: Date.now().toString(), ingredientId: ingredients[0].id, weight: 10 }]);
  };

  const removeRow = (uid: string) => {
    setRows(rows.filter((r) => r.uid !== uid));
  };

  // 計算配方總營養素與成分排序
  const computeLabel = () => {
    let totalCal = 0,
      totalPro = 0,
      totalFat = 0,
      totalSat = 0,
      totalTrans = 0,
      totalCarb = 0,
      totalSug = 0,
      totalSod = 0;

    const allergenSet = new Set<string>();
    const weightMap: { name: string; weight: number }[] = [];

    for (const r of rows) {
      const item = ingredients.find((i) => i.id === r.ingredientId);
      if (!item || r.weight <= 0) continue;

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

      // 若此項為過油食材，疊加吸收的大豆沙拉油營養與重量
      if (item.id === oilTargetId && oilAbsorbRate > 0) {
        const absorbedOilWeight = r.weight * (oilAbsorbRate / 100);
        const oilItem = ingredients.find((i) => i.id === "soy_oil");
        if (oilItem) {
          const oilFactor = absorbedOilWeight / 100;
          totalCal += oilItem.calories * oilFactor;
          totalFat += oilItem.fat * oilFactor;
          totalSat += oilItem.saturatedFat * oilFactor;
          totalTrans += oilItem.transFat * oilFactor;
          weightMap.push({ name: oilItem.expandedIngredients, weight: absorbedOilWeight });
        }
      }
    }

    // 依重量降冪排列成分
    weightMap.sort((a, b) => b.weight - a.weight);
    const ingredientListText = weightMap.map((w) => w.name).join("、") || "無";

    // 依煮熟後成品總重換算每 100g 濃度（自動反映失水濃縮）
    const safeCooked = cookedWeight > 0 ? cookedWeight : 100;
    const per100Factor = 100 / safeCooked;
    const perServingFactor = safeCooked / (servings > 0 ? servings : 1) / safeCooked;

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

    // 三大營養素熱量誤差檢核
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
    };
  };

  const labelResult = computeLabel();

  return (
    <div style={{ maxWidth: 520, margin: "0 auto", paddingBottom: 40 }}>
      {/* 頂部標題列 */}
      <header style={{ backgroundColor: "#1E3A8A", color: "white", padding: "16px", textAlign: "center" }}>
        <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>台灣食安法食品標籤助手 (手機測試版)</h1>
        <p style={{ margin: "4px 0 0", fontSize: 12, opacity: 0.85 }}>AI 拍照建檔 ＋ 調理包失水吸油精算</p>
      </header>

      {/* 分頁切換按鈕 */}
      <div style={{ display: "flex", backgroundColor: "white", borderBottom: "1px solid #E5E7EB" }}>
        <button
          onClick={() => setActiveTab("scan")}
          style={{
            flex: 1,
            padding: "14px 8px",
            fontWeight: 700,
            fontSize: 14,
            border: "none",
            borderBottom: activeTab === "scan" ? "3px solid #1E3A8A" : "none",
            backgroundColor: activeTab === "scan" ? "#EFF6FF" : "white",
            color: activeTab === "scan" ? "#1E3A8A" : "#4B5563",
          }}
        >
          📷 1. AI 拍照建檔調味料
        </button>
        <button
          onClick={() => setActiveTab("recipe")}
          style={{
            flex: 1,
            padding: "14px 8px",
            fontWeight: 700,
            fontSize: 14,
            border: "none",
            borderBottom: activeTab === "recipe" ? "3px solid #1E3A8A" : "none",
            backgroundColor: activeTab === "recipe" ? "#EFF6FF" : "white",
            color: activeTab === "recipe" ? "#1E3A8A" : "#4B5563",
          }}
        >
          🍲 2. 調理包計算與標籤
        </button>
      </div>

      {/* ================= 畫面 1：AI 拍照建檔 ================= */}
      {activeTab === "scan" && (
        <div style={{ padding: 16 }}>
          <div style={{ backgroundColor: "white", padding: 16, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <label
              style={{
                display: "block",
                backgroundColor: "#2563EB",
                color: "white",
                textAlign: "center",
                padding: "14px",
                borderRadius: 10,
                fontWeight: 700,
                fontSize: 16,
                cursor: "pointer",
              }}
            >
              {scanning ? "⏳ AI 正在辨識包裝成分與數據..." : "📷 點此開啟相機 / 選取調味料背面照"}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoUpload}
                disabled={scanning}
                style={{ display: "none" }}
              />
            </label>
            <p style={{ fontSize: 12, color: "#6B7280", marginTop: 8, textAlign: "center" }}>
              請對準市售醬油、沙茶醬或調味粉背面的「成分表與營養標示」拍攝
            </p>

            {previewImg && (
              <div style={{ marginTop: 12, textAlign: "center" }}>
                <img
                  src={previewImg}
                  alt="包裝預覽"
                  style={{ maxHeight: 180, borderRadius: 8, border: "1px solid #D1D5DB" }}
                />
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
                  {warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* 人工核對與編輯表單 */}
            <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>調味料名稱（唯一鍵）</label>
                <input
                  type="text"
                  value={scanForm.name}
                  onChange={(e) => setScanForm({ ...scanForm, name: e.target.value })}
                  placeholder="例如：龜甲萬甘醇醬油"
                  style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>法定展開成分</label>
                <textarea
                  rows={2}
                  value={scanForm.expandedIngredients}
                  onChange={(e) => setScanForm({ ...scanForm, expandedIngredients: e.target.value })}
                  placeholder="例如：水、非基因改造黃豆、小麥、食鹽..."
                  style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>過敏原標記（頓號分隔）</label>
                <input
                  type="text"
                  value={allergenInput}
                  onChange={(e) => setAllergenInput(e.target.value)}
                  placeholder="例如：大豆、含麩質之穀物"
                  style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                />
              </div>

              <div style={{ fontSize: 13, fontWeight: 700, marginTop: 6, color: "#1E3A8A" }}>
                每 100 公克/毫升 營養數據核對：
              </div>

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
                      onChange={(e) =>
                        setScanForm({ ...scanForm, [f.key]: parseFloat(e.target.value) || 0 })
                      }
                      style={{
                        width: "100%",
                        padding: 6,
                        borderRadius: 6,
                        border: warnings.length > 0 ? "1px solid #EF4444" : "1px solid #D1D5DB",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                ))}
              </div>

              <button
                onClick={handleSaveCustomIngredient}
                style={{
                  marginTop: 12,
                  backgroundColor: "#059669",
                  color: "white",
                  padding: 12,
                  borderRadius: 8,
                  border: "none",
                  fontWeight: 700,
                  fontSize: 15,
                  cursor: "pointer",
                }}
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
          {/* 製程與失水參數設定 */}
          <div style={{ backgroundColor: "white", padding: 16, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <h2 style={{ margin: "0 0 12px", fontSize: 15, color: "#1E3A8A" }}>1. 調理包製程與重量參數</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={{ gridColumn: "span 2" }}>
                <label style={{ fontSize: 12, fontWeight: 700 }}>產品名稱</label>
                <input
                  type="text"
                  value={productTitle}
                  onChange={(e) => setProductTitle(e.target.value)}
                  style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>煮熟後成品淨重 (g)</label>
                <input
                  type="number"
                  value={cookedWeight}
                  onChange={(e) => setCookedWeight(parseFloat(e.target.value) || 0)}
                  style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #2563EB", backgroundColor: "#EFF6FF", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>固形物重 (g)</label>
                <input
                  type="number"
                  value={solidWeight}
                  onChange={(e) => setSolidWeight(parseFloat(e.target.value) || 0)}
                  style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>過油吸油食材</label>
                <select
                  value={oilTargetId}
                  onChange={(e) => setOilTargetId(e.target.value)}
                  style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB" }}
                >
                  <option value="">無過油製程</option>
                  {ingredients.map((ing) => (
                    <option key={ing.id} value={ing.id}>
                      {ing.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>吸油率 (%)</label>
                <input
                  type="number"
                  value={oilAbsorbRate}
                  onChange={(e) => setOilAbsorbRate(parseFloat(e.target.value) || 0)}
                  style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", boxSizing: "border-box" }}
                />
              </div>
            </div>
          </div>

          {/* 原料明細輸入 */}
          <div style={{ backgroundColor: "white", padding: 16, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <h2 style={{ margin: 0, fontSize: 15, color: "#1E3A8A" }}>2. 投入原料與生重 (g)</h2>
              <button
                onClick={addRow}
                style={{ backgroundColor: "#2563EB", color: "white", border: "none", padding: "6px 12px", borderRadius: 6, fontSize: 12, fontWeight: 700 }}
              >
                + 新增原料
              </button>
            </div>

            {rows.map((r) => (
              <div key={r.uid} style={{ display: "flex", gap: 6, marginBottom: 8 }}>
                <select
                  value={r.ingredientId}
                  onChange={(e) =>
                    setRows(rows.map((item) => (item.uid === r.uid ? { ...item, ingredientId: e.target.value } : item)))
                  }
                  style={{ flex: 2, padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", fontSize: 13 }}
                >
                  {ingredients.map((ing) => (
                    <option key={ing.id} value={ing.id}>
                      {ing.isCustom ? `★ ${ing.name}` : ing.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={r.weight}
                  onChange={(e) =>
                    setRows(rows.map((item) => (item.uid === r.uid ? { ...item, weight: parseFloat(e.target.value) || 0 } : item)))
                  }
                  style={{ flex: 1, padding: 8, borderRadius: 6, border: "1px solid #D1D5DB", fontSize: 13, width: 60 }}
                />
                <button
                  onClick={() => removeRow(r.uid)}
                  style={{ backgroundColor: "#FEE2E2", color: "#DC2626", border: "none", borderRadius: 6, padding: "0 10px", fontWeight: 700 }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* 台灣食安法標籤即時預覽 */}
          <div style={{ backgroundColor: "white", padding: 16, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <h2 style={{ margin: "0 0 10px", fontSize: 15, color: "#1E3A8A" }}>3. 台灣食安法標籤即時預覽</h2>

            {labelResult.kcalWarn && (
              <div style={{ padding: 8, backgroundColor: "#FEF2F2", color: "#B91C1C", fontSize: 12, borderRadius: 6, marginBottom: 10 }}>
                {labelResult.kcalWarn}
              </div>
            )}

            <div style={{ border: "2px solid black", padding: 12, fontSize: 12, lineHeight: 1.5, color: "black" }}>
              <div><strong>品名：</strong>{productTitle}</div>
              <div><strong>內容物：</strong>{labelResult.ingredientListText}</div>
              <div>
                <strong>淨重：</strong>{cookedWeight} 公克（固形物：{solidWeight} 公克）
              </div>
              <div><strong>過敏原資訊：</strong>{labelResult.allergensText}</div>

              <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 10, border: "1.5px solid black" }}>
                <thead>
                  <tr>
                    <th colSpan={3} style={{ borderBottom: "1px solid black", padding: 4, fontSize: 14 }}>
                      營養標示
                    </th>
                  </tr>
                  <tr>
                    <td colSpan={3} style={{ borderBottom: "1.5px solid black", padding: "4px 6px" }}>
                      每一份量 {Math.round(cookedWeight / (servings || 1))} 公克<br />
                      本包裝含 {servings} 份
                    </td>
                  </tr>
                  <tr style={{ borderBottom: "1px solid black" }}>
                    <th style={{ textAlign: "left", padding: "3px 6px" }}></th>
                    <th style={{ textAlign: "right", padding: "3px 6px" }}>每份</th>
                    <th style={{ textAlign: "right", padding: "3px 6px" }}>每100公克</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ padding: "2px 6px" }}>熱量</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.perServ.cal, "cal")} 大卡</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.per100.cal, "cal")} 大卡</td>
                  </tr>
                  <tr>
                    <td style={{ padding: "2px 6px" }}>蛋白質</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.perServ.pro, "macro")} 公克</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.per100.pro, "macro")} 公克</td>
                  </tr>
                  <tr>
                    <td style={{ padding: "2px 6px" }}>脂肪</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.perServ.fat, "macro")} 公克</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.per100.fat, "macro")} 公克</td>
                  </tr>
                  <tr>
                    <td style={{ padding: "2px 6px", paddingLeft: 16 }}>飽和脂肪</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.perServ.sat, "macro")} 公克</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.per100.sat, "macro")} 公克</td>
                  </tr>
                  <tr>
                    <td style={{ padding: "2px 6px", paddingLeft: 16 }}>反式脂肪</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.perServ.trans, "trans")} 公克</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.per100.trans, "trans")} 公克</td>
                  </tr>
                  <tr>
                    <td style={{ padding: "2px 6px" }}>碳水化合物</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.perServ.carb, "macro")} 公克</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.per100.carb, "macro")} 公克</td>
                  </tr>
                  <tr>
                    <td style={{ padding: "2px 6px", paddingLeft: 16 }}>糖</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.perServ.sug, "macro")} 公克</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.per100.sug, "macro")} 公克</td>
                  </tr>
                  <tr>
                    <td style={{ padding: "2px 6px" }}>鈉</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.perServ.sod, "sodium")} 毫克</td>
                    <td style={{ textAlign: "right", padding: "2px 6px" }}>{formatTwNutrient(labelResult.per100.sod, "sodium")} 毫克</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
