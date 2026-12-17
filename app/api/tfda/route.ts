import { NextResponse } from "next/server";

// 快取於 Vercel 伺服器記憶體，避免每次重複下載
let cachedIngredients: unknown[] | null = null;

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

    // 衛福部食藥署「食品營養成分資料庫(新版)」官方開放資料 JSON 端點
    const TFDA_OPEN_DATA_URL =
      "https://fda.gov.tw";

    const response = await fetch(TFDA_OPEN_DATA_URL, {
      next: { revalidate: 86400 }, // 每日自動更新快取
    });

    if (!response.ok) {
      throw new Error(`食藥署開放資料伺服器回應異常 (${response.status})`);
    }

    const rawList = await response.json();

    // 食藥署資料為「一筆一個營養素」的長表格，需依「整合編號」合併為「一項食材一筆物件」
    const map = new Map<string, Record<string, unknown>>();

    for (const row of rawList) {
      const id = row["整合編號"];
      const name = row["樣品名稱"];
      if (!id || !name) continue;

      if (!map.has(id)) {
        // 清理樣品名稱（去除括號內的俗名或部位冗字，保留作為顯示名稱）
        const cleanName = String(name).trim();
        const category = String(row["食品分類"] || "").trim();

        // 依據食藥署分類自動推斷台灣法定過敏原
        const allergens: string[] = [];
        if (category.includes("魚貝")) {
          if (cleanName.includes("蝦") || cleanName.includes("蟹") || cleanName.includes("龍蝦")) {
            allergens.push("甲殼類");
          } else if (cleanName.includes("魚")) {
            allergens.push("魚類");
          }
        }
        if (category.includes("蛋")) allergens.push("蛋");
        if (category.includes("乳")) allergens.push("牛奶");
        if (cleanName.includes("花生")) allergens.push("花生");
        if (cleanName.includes("芝麻")) allergens.push("芝麻");
        if (cleanName.includes("黃豆") || cleanName.includes("大豆") || cleanName.includes("豆腐") || cleanName.includes("豆干")) {
          allergens.push("大豆");
        }
        if (cleanName.includes("小麥") || cleanName.includes("麵粉") || cleanName.includes("麵條")) {
          allergens.push("含麩質之穀物");
        }

        map.set(id, {
          id: `tfda_${id}`,
          name: cleanName,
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
      const val = parseFloat(row["每100克含量"]) || 0;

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
      source: "tfda_live",
      data: resultList,
    });
  } catch (error: unknown) {
    console.error("TFDA Fetch Error:", error);
    const message = error instanceof Error ? error.message : "無法連線至食藥署資料庫";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
