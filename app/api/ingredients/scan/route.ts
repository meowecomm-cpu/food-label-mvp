import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type, Schema } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const ingredientScanSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    productName: {
      type: Type.STRING,
      description: "產品完整品名（繁體中文）",
    },
    ingredientsText: {
      type: Type.STRING,
      description:
        "綜合所有照片中的完整成分表文字（繁體中文），請保留原始括弧展開內容與食品添加物名稱（如 L-麩酸鈉、焦糖色素），若無標示請回傳空字串",
    },
    allergens: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "依據台灣法定 11 項過敏原標準，從包裝警語或成分中萃取出的過敏原陣列（僅限：甲殼類、芒果、花生、牛奶、羊奶、蛋、堅果類、芝麻、含麩質之穀物、大豆、魚類、亞硫酸鹽類）",
    },
    basisType: {
      type: Type.STRING,
      enum: ["PER_100G", "PER_SERVING_ONLY"],
      description:
        "包裝營養標示的基準欄位：若有『每100公克』或『每100毫升』請選 PER_100G；若僅有『每份』欄位請選 PER_SERVING_ONLY",
    },
    servingWeightGrams: {
      type: Type.NUMBER,
      description:
        "每一份量（公克或毫升）的數字。若 basisType 為 PER_100G 可填 100；若僅有每份標示，務必填寫包裝上的每一份量克數（例如 15）",
    },
    rawNutrients: {
      type: Type.OBJECT,
      description:
        "直接讀取圖片對應欄位（PER_100G 欄位優先，否則讀取每份欄位）的原始數值，若標示為 0 請填 0",
      properties: {
        calories: { type: Type.NUMBER, description: "熱量 (大卡 kcal)" },
        protein: { type: Type.NUMBER, description: "蛋白質 (公克 g)" },
        fat: { type: Type.NUMBER, description: "脂肪 (公克 g)" },
        saturatedFat: { type: Type.NUMBER, description: "飽和脂肪 (公克 g)" },
        transFat: { type: Type.NUMBER, description: "反式脂肪 (公克 g)" },
        carbohydrates: { type: Type.NUMBER, description: "碳水化合物 (公克 g)" },
        sugar: { type: Type.NUMBER, description: "糖 (公克 g)" },
        sodium: { type: Type.NUMBER, description: "鈉 (毫克 mg)" },
      },
      required: [
        "calories",
        "protein",
        "fat",
        "saturatedFat",
        "transFat",
        "carbohydrates",
        "sugar",
        "sodium",
      ],
    },
  },
  required: [
    "productName",
    "ingredientsText",
    "allergens",
    "basisType",
    "servingWeightGrams",
    "rawNutrients",
  ],
};

const round1 = (num: number) => Math.round((num + Number.EPSILON) * 10) / 10;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    // 支援一次接收多張圖片（最多 4 張）
    const files = formData.getAll("images") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "請至少上傳一張調味料包裝照片" }, { status: 400 });
    }

    if (files.length > 4) {
      return NextResponse.json({ error: "單次最多支援上傳 4 張照片" }, { status: 400 });
    }

    // 將所有照片轉為 Base64 陣列
    const imageParts = await Promise.all(
      files.map(async (file) => {
        const arrayBuffer = await file.arrayBuffer();
        const base64Image = Buffer.from(arrayBuffer).toString("base64");
        return {
          inlineData: {
            data: base64Image,
            mimeType: file.type || "image/jpeg",
          },
        };
      })
    );

    const prompt = `
      你是一位精通台灣《食品安全衛生管理法》的食品標示專家。
      使用者上傳了同一項市售調味料或食品原料的 ${files.length} 張包裝照片（例如一張拍品名與成分表、另一張拍營養標示與過敏原）。
      請綜合判讀所有照片中的資訊，整合成一筆完整的原料資料。

      【重要規則】：
      1. 全部文字必須輸出為台灣標準「繁體中文」，食品添加物名稱請精準辨識（如 L-麩酸鈉、5'-次黃嘌呤核苷磷酸二鈉、焦糖色素）。
      2. 營養標示若同時有「每份」與「每100公克（或每100毫升）」兩欄，**務必優先讀取「每100公克/毫升」那一欄**，並將 basisType 設為 PER_100G。
      3. 若包裝上**只有「每份」一欄**，請讀取該欄數值，將 basisType 設為 PER_SERVING_ONLY，並精準讀取「每一份量 X 公克（或毫升）」填入 servingWeightGrams。
      4. 特別注意小數點（例如 0.8 公克切勿誤判為 8 公克），任何單項營養素（鈉除外）在每 100 克中絕對不可能超過 100 克。
    `;

    // 使用最新官方推薦模型 gemini-3.5-flash-lite
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [...imageParts, prompt],
      config: {
        responseMimeType: "application/json",
        responseSchema: ingredientScanSchema,
        temperature: 0.1,
      },
    });

    if (!response.text) {
      throw new Error("AI 未回傳辨識結果");
    }

    const parsed = JSON.parse(response.text);

    // 自動單位換算為每 100 公克
    let multiplier = 1;
    if (parsed.basisType === "PER_SERVING_ONLY") {
      if (!parsed.servingWeightGrams || parsed.servingWeightGrams <= 0) {
        return NextResponse.json(
          { error: "無法辨識包裝上的「每一份量」克數，請重拍或手動輸入" },
          { status: 422 }
        );
      }
      multiplier = 100 / parsed.servingWeightGrams;
    }

    const per100g = {
      calories: round1(parsed.rawNutrients.calories * multiplier),
      protein: round1(parsed.rawNutrients.protein * multiplier),
      fat: round1(parsed.rawNutrients.fat * multiplier),
      saturatedFat: round1(parsed.rawNutrients.saturatedFat * multiplier),
      transFat: round1(parsed.rawNutrients.transFat * multiplier),
      carbohydrates: round1(parsed.rawNutrients.carbohydrates * multiplier),
      sugar: round1(parsed.rawNutrients.sugar * multiplier),
      sodium: round1(parsed.rawNutrients.sodium * multiplier),
    };

    // 後端數學邏輯自動驗算
    const warnings: string[] = [];
    const gramFields: (keyof typeof per100g)[] = [
      "protein",
      "fat",
      "saturatedFat",
      "transFat",
      "carbohydrates",
      "sugar",
    ];
    for (const field of gramFields) {
      if (per100g[field] > 100) {
        warnings.push(`偵測到「${field}」每100g含量高達 ${per100g[field]}g（超過100g），可能為小數點反光誤判，請人工核對包裝！`);
      }
    }

    if (per100g.saturatedFat + per100g.transFat > per100g.fat + 0.2) {
      warnings.push("飽和脂肪與反式脂肪加總大於總脂肪，請核對脂肪欄位數字。");
    }

    if (per100g.sugar > per100g.carbohydrates + 0.2) {
      warnings.push("「糖」含量大於「總碳水化合物」，請核對碳水化合物與糖欄位。");
    }

    const calculatedKcal =
      per100g.protein * 4 + per100g.fat * 9 + per100g.carbohydrates * 4;
    if (per100g.calories > 10) {
      const diffRatio = Math.abs(calculatedKcal - per100g.calories) / per100g.calories;
      if (diffRatio > 0.2) {
        warnings.push(
          `三大營養素換算熱量（約 ${round1(calculatedKcal)} kcal）與標示熱量（${per100g.calories} kcal）落差超過 20%，請核對數字（若為米酒、果醋或含赤藻糖醇產品則屬正常）。`
        );
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        productName: parsed.productName,
        ingredientsText: parsed.ingredientsText,
        allergens: parsed.allergens,
        conversionInfo: {
          photoCount: files.length,
          detectedBasis: parsed.basisType,
          servingWeightGrams: parsed.servingWeightGrams,
          appliedMultiplier: round1(multiplier),
        },
        per100g,
      },
      warnings,
    });
  } catch (error: unknown) {
    console.error("AI Scan Error:", error);
    const message = error instanceof Error ? error.message : "辨識過程發生未知錯誤";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
