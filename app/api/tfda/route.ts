import { NextResponse } from "next/server";

let cachedIngredients: unknown[] | null = null;

// 備援多個高速靜態來源（優先從全球 CDN 讀取台灣食藥署食品營養成分資料庫）
const DATA_SOURCES = [
  "https://githubusercontent.com",
  "https://githubusercontent.com",
  "https://fda.gov.tw",
];

export async function GET() {
  try {
    if (cachedIngredients && cachedIngredients.length > 0) {
      return NextResponse.json({
        success: true,
        count: cachedIngredients.length,
        source: "cache",
        data: cachedIngredients,
      });
    }

    let rawList: Record<string, unknown>[] | null = null;
    let lastError = "";

    for (const url of DATA_SOURCES) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(url, {
          signal: controller.signal,
          headers: {
            "User-Agent": "Mozilla/5.0 (compatible; FoodLabelMVP/1.0)",
            Accept: "application/json",
          },
        });
        clearTimeout(timeout);

        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json) && json.length > 0) {
            rawList = json;
            break;
          }
        }
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err);
      }
    }

    if (!rawList) {
      throw new Error(`無法取得食藥署資料庫 (${lastError || "來源連線逾時"})`);
    }

    const map = new Map<string, Record<string, unknown>>();

    for (const row of rawList) {
      // 支援政府原始格式（整合編號/樣品名稱）與社群整理格式（id/name）
      const id = String(row["整合編號"] || row["id"] || row["sample_id"] || "").trim();
      const name = String(row["樣品名稱"] || row["name"] || row["sample_name"] || "").trim();
      if (!id || !name) continue;

      const category = String(row["食品分類"] || row["category"] || "").trim();

      // 若來源已是整理好的「一食材一物件」格式
      if (row["calories"] !== undefined || row["熱量"] !== undefined) {
        map.set(id, {
          id: `tfda_${id}`,
          name,
          category,
          expandedIngredients: name,
          allergens: detectAllergens(name, category),
          calories: Number(row["calories"] ?? row["熱量"] ?? 0) || 0,
          protein: Number(row["protein"] ?? row["蛋白質"] ?? 0) || 0,
          fat: Number(row["fat"] ?? row["脂肪"] ?? 0) || 0,
          saturatedFat: Number(row["saturatedFat"] ?? row["飽和脂肪"] ?? 0) || 0,
          transFat: Number(row["transFat"] ?? row["反式脂肪"] ?? 0) || 0,
          carbohydrates: Number(row["carbohydrates"] ?? row["碳水化合物"] ?? 0) || 0,
          sugar: Number(row["sugar"] ?? row["糖"] ?? 0) || 0,
          sodium: Number(row["sodium"] ?? row["鈉"] ?? 0) || 0,
          isTfda: true,
        });
        continue;
      }

      // 政府原始「長表格（一項一營養素）」合併邏輯
      if (!map.has(id)) {
        map.set(id, {
          id: `tfda_${id}`,
          name,
          category,
          expandedIngredients: name,
          allergens: detectAllergens(name, category),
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

      if (itemName === "修正熱量" || (itemName === "熱量" && item.calories === 0)) {
        item.calories = val;
      } else if (itemName === "粗蛋白") {
        item.protein = val;
      } else if (itemName === "粗脂肪") {
        item.fat = val;
      } else if (itemName === "飽和脂肪") {
        item.saturatedFat = val;
      } else if (itemName === "反式脂肪") {
        item.transFat = val;
      } else if (itemName === "總碳水化合物") {
        item.carbohydrates = val;
      } else if (itemName === "糖質總量") {
        item.sugar = val;
      } else if (itemName === "鈉") {
        item.sodium = val;
      }
    }

    const resultList = Array.from(map.values());
    cachedIngredients = resultList;

    return NextResponse.json({
      success: true,
      count: resultList.length,
      source: "cdn_mirror",
      data: resultList,
    });
  } catch (error: unknown) {
    console.error("TFDA Fetch Error:", error);
    const message = error instanceof Error ? error.message : "無法連線至食藥署資料庫";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function detectAllergens(cleanName: string, category: string): string[] {
  const allergens: string[] = [];
  if (category.includes("魚貝") || cleanName.includes("魚") || cleanName.includes("蝦") || cleanName.includes("蟹")) {
    if (cleanName.includes("蝦") || cleanName.includes("蟹") || cleanName.includes("龍蝦")) {
      allergens.push("甲殼類");
    } else {
      allergens.push("魚類");
    }
  }
  if (category.includes("蛋") || cleanName.includes("雞蛋") || cleanName.includes("鴨蛋")) allergens.push("蛋");
  if (category.includes("乳") || cleanName.includes("牛奶") || cleanName.includes("鮮乳")) allergens.push("牛奶");
  if (cleanName.includes("花生")) allergens.push("花生");
  if (cleanName.includes("芝麻")) allergens.push("芝麻");
  if (cleanName.includes("黃豆") || cleanName.includes("大豆") || cleanName.includes("豆腐") || cleanName.includes("豆干")) {
    allergens.push("大豆");
  }
  if (cleanName.includes("小麥") || cleanName.includes("麵粉") || cleanName.includes("麵條")) {
    allergens.push("含麩質之穀物");
  }
  return allergens;
}
