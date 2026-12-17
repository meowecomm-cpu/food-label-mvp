export interface IngredientItem {
  id: string;
  category?: string;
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

// 台灣衛福部食藥署《食品營養成分資料庫》核心高頻生鮮與基礎原料（每100g可食部分）
export const FDA_CORE_INGREDIENTS: IngredientItem[] = [
  // === 水與基礎液體 ===
  { id: "fda_water", category: "液體", name: "水", expandedIngredients: "水", allergens: [], calories: 0, protein: 0, fat: 0, saturatedFat: 0, transFat: 0, carbohydrates: 0, sugar: 0, sodium: 0 },
  { id: "fda_rice_wine", category: "調味", name: "紅標純米料理米酒", expandedIngredients: "料理米酒", allergens: [], calories: 136, protein: 0.1, fat: 0, saturatedFat: 0, transFat: 0, carbohydrates: 0.8, sugar: 0.2, sodium: 2 },
  { id: "fda_shaoxing", category: "調味", name: "紹興酒", expandedIngredients: "紹興酒", allergens: [], calories: 112, protein: 0.8, fat: 0, saturatedFat: 0, transFat: 0, carbohydrates: 3.2, sugar: 1.1, sodium: 5 },

  // === 豬肉類 ===
  { id: "fda_pork_belly", category: "豬肉", name: "豬五花肉(帶皮)", expandedIngredients: "豬肉(台灣)", allergens: [], calories: 368, protein: 14.5, fat: 33.8, saturatedFat: 13.2, transFat: 0.2, carbohydrates: 0, sugar: 0, sodium: 48 },
  { id: "fda_pork_shoulder", category: "豬肉", name: "豬梅花肉(胛心肉)", expandedIngredients: "豬肉(台灣)", allergens: [], calories: 207, protein: 18.6, fat: 14.2, saturatedFat: 5.4, transFat: 0.1, carbohydrates: 0, sugar: 0, sodium: 56 },
  { id: "fda_pork_tenderloin", category: "豬肉", name: "豬里肌肉(小里肌)", expandedIngredients: "豬肉(台灣)", allergens: [], calories: 136, protein: 21.4, fat: 5.1, saturatedFat: 1.9, transFat: 0, carbohydrates: 0, sugar: 0, sodium: 52 },
  { id: "fda_pork_hind", category: "豬肉", name: "豬後腿肉(瘦肉)", expandedIngredients: "豬肉(台灣)", allergens: [], calories: 123, protein: 20.8, fat: 4.0, saturatedFat: 1.5, transFat: 0, carbohydrates: 0, sugar: 0, sodium: 55 },
  { id: "fda_pork_ground_lean", category: "豬肉", name: "豬絞肉(細/瘦)", expandedIngredients: "豬肉(台灣)", allergens: [], calories: 185, protein: 19.2, fat: 11.5, saturatedFat: 4.3, transFat: 0.1, carbohydrates: 0, sugar: 0, sodium: 54 },
  { id: "fda_pork_ground_fat", category: "豬肉", name: "豬絞肉(粗/三七肥瘦)", expandedIngredients: "豬肉(台灣)", allergens: [], calories: 288, protein: 16.1, fat: 24.4, saturatedFat: 9.2, transFat: 0.1, carbohydrates: 0, sugar: 0, sodium: 50 },
  { id: "fda_pork_ribs", category: "豬肉", name: "豬排骨(小排)", expandedIngredients: "豬排骨(台灣)", allergens: [], calories: 256, protein: 17.5, fat: 20.1, saturatedFat: 7.8, transFat: 0.1, carbohydrates: 0, sugar: 0, sodium: 62 },
  { id: "fda_pork_trotter", category: "豬肉", name: "豬腳(帶皮帶骨可食部)", expandedIngredients: "豬腳(台灣)", allergens: [], calories: 274, protein: 19.8, fat: 21.0, saturatedFat: 7.5, transFat: 0.1, carbohydrates: 0, sugar: 0, sodium: 68 },
  { id: "fda_pork_tendon", category: "豬肉", name: "豬蹄筋(生)", expandedIngredients: "豬蹄筋(台灣)", allergens: [], calories: 158, protein: 34.2, fat: 1.5, saturatedFat: 0.5, transFat: 0, carbohydrates: 0, sugar: 0, sodium: 75 },
  { id: "fda_pork_intestine", category: "豬肉", name: "豬大腸(生)", expandedIngredients: "豬大腸(台灣)", allergens: [], calories: 196, protein: 9.8, fat: 16.9, saturatedFat: 6.2, transFat: 0.1, carbohydrates: 0.4, sugar: 0, sodium: 82 },

  // === 牛肉與羊肉類 ===
  { id: "fda_beef_rib", category: "牛肉", name: "牛肋條(牛腩)", expandedIngredients: "牛肉", allergens: [], calories: 295, protein: 17.5, fat: 24.5, saturatedFat: 10.2, transFat: 0.8, carbohydrates: 0, sugar: 0, sodium: 55 },
  { id: "fda_beef_shank", category: "牛肉", name: "牛腱心(花腱)", expandedIngredients: "牛肉", allergens: [], calories: 139, protein: 21.8, fat: 5.2, saturatedFat: 2.1, transFat: 0.2, carbohydrates: 0, sugar: 0, sodium: 64 },
  { id: "fda_beef_tendon", category: "牛肉", name: "牛筋(生)", expandedIngredients: "牛筋", allergens: [], calories: 162, protein: 35.1, fat: 1.6, saturatedFat: 0.7, transFat: 0.1, carbohydrates: 0, sugar: 0, sodium: 72 },
  { id: "fda_beef_brisket", category: "牛肉", name: "牛五花肉片(雪花牛)", expandedIngredients: "牛肉", allergens: [], calories: 332, protein: 15.8, fat: 29.4, saturatedFat: 12.6, transFat: 1.1, carbohydrates: 0, sugar: 0, sodium: 52 },
  { id: "fda_beef_chuck", category: "牛肉", name: "牛梅花肉(板腱)", expandedIngredients: "牛肉", allergens: [], calories: 168, protein: 20.4, fat: 9.1, saturatedFat: 3.8, transFat: 0.3, carbohydrates: 0, sugar: 0, sodium: 58 },
  { id: "fda_lamb_slice", category: "羊肉", name: "羊肉片(帶皮羊肉塊)", expandedIngredients: "羊肉", allergens: [], calories: 218, protein: 18.9, fat: 15.3, saturatedFat: 6.9, transFat: 0.6, carbohydrates: 0, sugar: 0, sodium: 66 },

  // === 禽肉與蛋類 ===
  { id: "fda_chicken_breast", category: "禽肉", name: "雞胸肉(去皮清胸)", expandedIngredients: "雞肉", allergens: [], calories: 109, protein: 23.3, fat: 1.2, saturatedFat: 0.3, transFat: 0, carbohydrates: 0, sugar: 0, sodium: 45 },
  { id: "fda_chicken_thigh_skin", category: "禽肉", name: "去骨雞腿肉(帶皮)", expandedIngredients: "雞肉", allergens: [], calories: 182, protein: 18.1, fat: 11.7, saturatedFat: 3.4, transFat: 0.1, carbohydrates: 0, sugar: 0, sodium: 68 },
  { id: "fda_chicken_thigh_skinless", category: "禽肉", name: "去骨雞腿肉(去皮)", expandedIngredients: "雞肉", allergens: [], calories: 128, protein: 19.8, fat: 4.9, saturatedFat: 1.4, transFat: 0, carbohydrates: 0, sugar: 0, sodium: 71 },
  { id: "fda_chicken_wing", category: "禽肉", name: "雞翅(三節翅可食部)", expandedIngredients: "雞翅", allergens: [], calories: 211, protein: 18.4, fat: 14.8, saturatedFat: 4.2, transFat: 0.1, carbohydrates: 0, sugar: 0, sodium: 74 },
  { id: "fda_duck_breast", category: "禽肉", name: "鴨肉(帶皮鴨胸/鴨腿)", expandedIngredients: "鴨肉", allergens: [], calories: 245, protein: 17.6, fat: 18.9, saturatedFat: 6.1, transFat: 0.1, carbohydrates: 0, sugar: 0, sodium: 65 },
  { id: "fda_chicken_egg", category: "蛋類", name: "雞蛋(去殼全蛋液)", expandedIngredients: "雞蛋", allergens: ["蛋"], calories: 143, protein: 12.6, fat: 9.5, saturatedFat: 3.1, transFat: 0, carbohydrates: 1.2, sugar: 0.4, sodium: 138 },
  { id: "fda_quail_egg", category: "蛋類", name: "鵪鶉蛋(去殼)", expandedIngredients: "鵪鶉蛋", allergens: ["蛋"], calories: 158, protein: 13.1, fat: 11.1, saturatedFat: 3.6, transFat: 0, carbohydrates: 0.4, sugar: 0.4, sodium: 141 },

  // === 水產海鮮類 ===
  { id: "fda_salmon", category: "水產", name: "鮭魚(輪切/菲力)", expandedIngredients: "鮭魚", allergens: ["魚類"], calories: 208, protein: 20.4, fat: 13.4, saturatedFat: 3.1, transFat: 0, carbohydrates: 0, sugar: 0, sodium: 48 },
  { id: "fda_mackerel", category: "水產", name: "鯖魚(去骨魚片)", expandedIngredients: "鯖魚", allergens: ["魚類"], calories: 262, protein: 19.2, fat: 19.8, saturatedFat: 5.2, transFat: 0, carbohydrates: 0.1, sugar: 0, sodium: 85 },
  { id: "fda_milkfish", category: "水產", name: "虱目魚肚(無刺)", expandedIngredients: "虱目魚", allergens: ["魚類"], calories: 198, protein: 18.6, fat: 13.2, saturatedFat: 4.4, transFat: 0, carbohydrates: 0, sugar: 0, sodium: 64 },
  { id: "fda_tilapia", category: "水產", name: "台灣鯛魚片(吳郭魚)", expandedIngredients: "鯛魚", allergens: ["魚類"], calories: 96, protein: 20.1, fat: 1.7, saturatedFat: 0.6, transFat: 0, carbohydrates: 0, sugar: 0, sodium: 52 },
  { id: "fda_bass", category: "水產", name: "金目鱸魚片", expandedIngredients: "鱸魚", allergens: ["魚類"], calories: 105, protein: 19.8, fat: 2.5, saturatedFat: 0.7, transFat: 0, carbohydrates: 0, sugar: 0, sodium: 58 },
  { id: "fda_shrimp", category: "水產", name: "白蝦仁(去殼去腸泥)", expandedIngredients: "蝦仁", allergens: ["甲殼類"], calories: 85, protein: 18.8, fat: 0.7, saturatedFat: 0.2, transFat: 0, carbohydrates: 0.4, sugar: 0, sodium: 165 },
  { id: "fda_squid", category: "水產", name: "透抽/中卷(生)", expandedIngredients: "透抽", allergens: [], calories: 76, protein: 16.2, fat: 0.8, saturatedFat: 0.2, transFat: 0, carbohydrates: 0.5, sugar: 0, sodium: 142 },
  { id: "fda_clam", category: "水產", name: "文蛤(去殼蛤蜊肉)", expandedIngredients: "蛤蜊", allergens: [], calories: 55, protein: 10.2, fat: 0.8, saturatedFat: 0.2, transFat: 0, carbohydrates: 1.6, sugar: 0, sodium: 380 },

  // === 根莖澱粉與蔬菜類 ===
  { id: "fda_radish", category: "蔬菜", name: "白蘿蔔", expandedIngredients: "白蘿蔔", allergens: [], calories: 16, protein: 0.6, fat: 0.1, saturatedFat: 0, transFat: 0, carbohydrates: 3.6, sugar: 1.8, sodium: 38 },
  { id: "fda_carrot", category: "蔬菜", name: "紅蘿蔔", expandedIngredients: "紅蘿蔔", allergens: [], calories: 37, protein: 1.0, fat: 0.2, saturatedFat: 0, transFat: 0, carbohydrates: 8.5, sugar: 4.8, sodium: 56 },
  { id: "fda_potato", category: "蔬菜", name: "馬鈴薯", expandedIngredients: "馬鈴薯", allergens: [], calories: 77, protein: 2.0, fat: 0.1, saturatedFat: 0, transFat: 0, carbohydrates: 17.5, sugar: 0.8, sodium: 6 },
  { id: "fda_sweet_potato", category: "蔬菜", name: "地瓜(黃肉甘藷)", expandedIngredients: "甘藷", allergens: [], calories: 114, protein: 1.3, fat: 0.2, saturatedFat: 0.1, transFat: 0, carbohydrates: 27.1, sugar: 6.5, sodium: 32 },
  { id: "fda_taro", category: "蔬菜", name: "芋頭", expandedIngredients: "芋頭", allergens: [], calories: 118, protein: 2.2, fat: 0.2, saturatedFat: 0.1, transFat: 0, carbohydrates: 27.4, sugar: 1.1, sodium: 11 },
  { id: "fda_onion", category: "蔬菜", name: "洋蔥", expandedIngredients: "洋蔥", allergens: [], calories: 40, protein: 1.1, fat: 0.1, saturatedFat: 0, transFat: 0, carbohydrates: 9.3, sugar: 4.2, sodium: 4 },
  { id: "fda_tomato", category: "蔬菜", name: "牛番茄", expandedIngredients: "番茄", allergens: [], calories: 19, protein: 0.9, fat: 0.2, saturatedFat: 0, transFat: 0, carbohydrates: 4.1, sugar: 2.6, sodium: 5 },
  { id: "fda_cabbage", category: "蔬菜", name: "高麗菜(甘藍)", expandedIngredients: "高麗菜", allergens: [], calories: 23, protein: 1.3, fat: 0.1, saturatedFat: 0, transFat: 0, carbohydrates: 5.2, sugar: 3.1, sodium: 14 },
  { id: "fda_napa_cabbage", category: "蔬菜", name: "大白菜(包心白菜)", expandedIngredients: "大白菜", allergens: [], calories: 14, protein: 1.2, fat: 0.1, saturatedFat: 0, transFat: 0, carbohydrates: 2.9, sugar: 1.4, sodium: 18 },
  { id: "fda_broccoli", category: "蔬菜", name: "青花菜(綠花椰)", expandedIngredients: "青花菜", allergens: [], calories: 33, protein: 3.2, fat: 0.3, saturatedFat: 0.1, transFat: 0, carbohydrates: 6.2, sugar: 1.7, sodium: 28 },
  { id: "fda_bamboo", category: "蔬菜", name: "竹筍(熟筍塊)", expandedIngredients: "竹筍", allergens: [], calories: 22, protein: 2.1, fat: 0.2, saturatedFat: 0, transFat: 0, carbohydrates: 4.3, sugar: 1.5, sodium: 6 },
  { id: "fda_corn_kernel", category: "蔬菜", name: "甜玉米粒", expandedIngredients: "甜玉米", allergens: [], calories: 96, protein: 3.3, fat: 1.2, saturatedFat: 0.2, transFat: 0, carbohydrates: 21.0, sugar: 4.5, sodium: 12 },
  { id: "fda_pickled_mustard", category: "蔬菜", name: "酸菜(客家酸菜葉)", expandedIngredients: "酸菜(芥菜、食鹽)", allergens: [], calories: 24, protein: 1.5, fat: 0.2, saturatedFat: 0, transFat: 0, carbohydrates: 4.8, sugar: 0.6, sodium: 1850 },

  // === 菇類與豆製品 ===
  { id: "fda_shiitake_fresh", category: "菇類", name: "鮮香菇", expandedIngredients: "香菇", allergens: [], calories: 34, protein: 2.2, fat: 0.3, saturatedFat: 0.1, transFat: 0, carbohydrates: 7.4, sugar: 1.8, sodium: 5 },
  { id: "fda_shiitake_dry", category: "菇類", name: "乾香菇(未泡發)", expandedIngredients: "乾香菇", allergens: [], calories: 296, protein: 18.5, fat: 1.8, saturatedFat: 0.4, transFat: 0, carbohydrates: 65.4, sugar: 8.2, sodium: 24 },
  { id: "fda_king_oyster", category: "菇類", name: "杏鮑菇", expandedIngredients: "杏鮑菇", allergens: [], calories: 35, protein: 2.4, fat: 0.3, saturatedFat: 0.1, transFat: 0, carbohydrates: 7.5, sugar: 2.1, sodium: 4 },
  { id: "fda_enoki", category: "菇類", name: "金針菇", expandedIngredients: "金針菇", allergens: [], calories: 37, protein: 2.7, fat: 0.3, saturatedFat: 0.1, transFat: 0, carbohydrates: 7.8, sugar: 1.5, sodium: 3 },
  { id: "fda_wood_ear", category: "菇類", name: "黑木耳(濕)", expandedIngredients: "黑木耳", allergens: [], calories: 24, protein: 0.9, fat: 0.2, saturatedFat: 0, transFat: 0, carbohydrates: 5.8, sugar: 0.3, sodium: 12 },
  { id: "fda_tofu_firm", category: "豆製品", name: "板豆腐(傳統豆腐)", expandedIngredients: "豆腐(水、非基因改造黃豆、硫酸鈣)", allergens: ["大豆"], calories: 86, protein: 8.5, fat: 4.9, saturatedFat: 0.8, transFat: 0, carbohydrates: 2.4, sugar: 0.5, sodium: 8 },
  { id: "fda_tofu_silken", category: "豆製品", name: "嫩豆腐(盒裝)", expandedIngredients: "豆腐(水、非基因改造黃豆、葡萄糖酸-δ-內酯)", allergens: ["大豆"], calories: 53, protein: 5.1, fat: 2.8, saturatedFat: 0.5, transFat: 0, carbohydrates: 2.1, sugar: 0.6, sodium: 12 },
  { id: "fda_tofu_dried", category: "豆製品", name: "五香豆干", expandedIngredients: "豆干(水、黃豆、硫酸鈣、焦糖色素、香料)", allergens: ["大豆"], calories: 162, protein: 16.5, fat: 8.2, saturatedFat: 1.4, transFat: 0, carbohydrates: 6.4, sugar: 1.2, sodium: 420 },
  { id: "fda_yuba_fried", category: "豆製品", name: "炸豆皮(角螺/火鍋豆皮)", expandedIngredients: "炸豆皮(黃豆、大豆沙拉油)", allergens: ["大豆"], calories: 468, protein: 24.5, fat: 34.2, saturatedFat: 5.8, transFat: 0.2, carbohydrates: 16.8, sugar: 1.5, sodium: 35 },

  // === 辛香料 ===
  { id: "fda_ginger", category: "辛香料", name: "老薑", expandedIngredients: "薑", allergens: [], calories: 38, protein: 1.3, fat: 0.3, saturatedFat: 0.1, transFat: 0, carbohydrates: 8.4, sugar: 1.2, sodium: 8 },
  { id: "fda_garlic", category: "辛香料", name: "蒜頭(去皮蒜仁)", expandedIngredients: "蒜頭", allergens: [], calories: 132, protein: 5.8, fat: 0.3, saturatedFat: 0.1, transFat: 0, carbohydrates: 29.8, sugar: 1.2, sodium: 15 },
  { id: "fda_scallion", category: "辛香料", name: "青蔥", expandedIngredients: "蔥", allergens: [], calories: 28, protein: 1.5, fat: 0.2, saturatedFat: 0, transFat: 0, carbohydrates: 6.1, sugar: 2.3, sodium: 11 },
  { id: "fda_shallot", category: "辛香料", name: "紅蔥頭", expandedIngredients: "紅蔥頭", allergens: [], calories: 75, protein: 2.4, fat: 0.2, saturatedFat: 0, transFat: 0, carbohydrates: 17.2, sugar: 7.8, sodium: 12 },
  { id: "fda_chili", category: "辛香料", name: "紅辣椒", expandedIngredients: "辣椒", allergens: [], calories: 42, protein: 1.9, fat: 0.4, saturatedFat: 0.1, transFat: 0, carbohydrates: 9.2, sugar: 4.5, sodium: 9 },
  { id: "fda_star_anise", category: "辛香料", name: "八角", expandedIngredients: "八角", allergens: [], calories: 337, protein: 17.6, fat: 15.9, saturatedFat: 0.6, transFat: 0, carbohydrates: 50.0, sugar: 0, sodium: 16 },
  { id: "fda_sichuan_pepper", category: "辛香料", name: "花椒粒", expandedIngredients: "花椒", allergens: [], calories: 318, protein: 11.2, fat: 12.4, saturatedFat: 1.5, transFat: 0, carbohydrates: 56.5, sugar: 0, sodium: 22 },
  { id: "fda_white_pepper", category: "辛香料", name: "純白胡椒粉", expandedIngredients: "白胡椒粉", allergens: [], calories: 345, protein: 10.4, fat: 2.1, saturatedFat: 0.6, transFat: 0, carbohydrates: 68.6, sugar: 0.6, sodium: 5 },
  { id: "fda_black_pepper", category: "辛香料", name: "純黑胡椒粉", expandedIngredients: "黑胡椒粉", allergens: [], calories: 312, protein: 10.9, fat: 3.3, saturatedFat: 1.4, transFat: 0, carbohydrates: 64.0, sugar: 0.6, sodium: 20 },

  // === 油脂、糖、鹽、粉類與基礎調味 ===
  { id: "fda_soy_oil", category: "油脂", name: "大豆沙拉油", expandedIngredients: "大豆沙拉油", allergens: [], calories: 884, protein: 0, fat: 100, saturatedFat: 15.6, transFat: 0.5, carbohydrates: 0, sugar: 0, sodium: 0 },
  { id: "fda_lard", category: "油脂", name: "精緻豬油", expandedIngredients: "豬油(台灣)", allergens: [], calories: 902, protein: 0, fat: 100, saturatedFat: 39.2, transFat: 0.2, carbohydrates: 0, sugar: 0, sodium: 0 },
  { id: "fda_sesame_oil", category: "油脂", name: "純黑麻油(芝麻油)", expandedIngredients: "黑芝麻油", allergens: ["芝麻"], calories: 884, protein: 0, fat: 100, saturatedFat: 14.2, transFat: 0.2, carbohydrates: 0, sugar: 0, sodium: 0 },
  { id: "fda_white_sesame_oil", category: "油脂", name: "白芝麻香油", expandedIngredients: "香油(大豆沙拉油、白芝麻油)", allergens: ["芝麻"], calories: 884, protein: 0, fat: 100, saturatedFat: 15.1, transFat: 0.3, carbohydrates: 0, sugar: 0, sodium: 0 },
  { id: "fda_butter", category: "油脂", name: "無鹽奶油", expandedIngredients: "奶油(乳脂、水)", allergens: ["牛奶"], calories: 745, protein: 0.8, fat: 82.5, saturatedFat: 51.4, transFat: 2.8, carbohydrates: 0.1, sugar: 0.1, sodium: 11 },
  { id: "fda_salt", category: "調味", name: "精製食鹽(碘鹽)", expandedIngredients: "食鹽", allergens: [], calories: 0, protein: 0, fat: 0, saturatedFat: 0, transFat: 0, carbohydrates: 0, sugar: 0, sodium: 38758 },
  { id: "fda_white_sugar", category: "調味", name: "特級白砂糖", expandedIngredients: "砂糖", allergens: [], calories: 387, protein: 0, fat: 0, saturatedFat: 0, transFat: 0, carbohydrates: 99.9, sugar: 99.9, sodium: 0 },
  { id: "fda_brown_sugar", category: "調味", name: "二砂糖(紅糖)", expandedIngredients: "二砂糖", allergens: [], calories: 384, protein: 0.1, fat: 0, saturatedFat: 0, transFat: 0, carbohydrates: 98.8, sugar: 98.2, sodium: 12 },
  { id: "fda_rock_sugar", category: "調味", name: "冰糖", expandedIngredients: "冰糖", allergens: [], calories: 387, protein: 0, fat: 0, saturatedFat: 0, transFat: 0, carbohydrates: 99.8, sugar: 99.8, sodium: 0 },
  { id: "fda_msg", category: "調味", name: "味精(L-麩酸鈉)", expandedIngredients: "調味劑(L-麩酸鈉)", allergens: [], calories: 280, protein: 0, fat: 0, saturatedFat: 0, transFat: 0, carbohydrates: 0, sugar: 0, sodium: 12300 },
  { id: "fda_soy_sauce", category: "調味", name: "純釀造醬油(預設)", expandedIngredients: "醬油(水、非基因改造黃豆、小麥、食鹽、砂糖)", allergens: ["大豆", "含麩質之穀物"], calories: 68, protein: 7.2, fat: 0, saturatedFat: 0, transFat: 0, carbohydrates: 9.8, sugar: 4.5, sodium: 5200 },
  { id: "fda_vinegar_black", category: "調味", name: "烏醋", expandedIngredients: "烏醋(水、釀造米酢、糖、鹽、胡蘿蔔汁、洋蔥汁、番茄汁、柳橙汁、焦糖色素、香料)", allergens: [], calories: 42, protein: 0.5, fat: 0, saturatedFat: 0, transFat: 0, carbohydrates: 9.8, sugar: 6.2, sodium: 1680 },
  { id: "fda_vinegar_white", category: "調味", name: "糯米白醋", expandedIngredients: "釀造白醋(水、糯米)", allergens: [], calories: 18, protein: 0.2, fat: 0, saturatedFat: 0, transFat: 0, carbohydrates: 3.8, sugar: 0.5, sodium: 15 },
  { id: "fda_potato_starch", category: "粉類", name: "太白粉(馬鈴薯澱粉)", expandedIngredients: "馬鈴薯澱粉", allergens: [], calories: 332, protein: 0.2, fat: 0.1, saturatedFat: 0, transFat: 0, carbohydrates: 82.6, sugar: 0, sodium: 8 },
  { id: "fda_corn_starch", category: "粉類", name: "玉米粉(玉米澱粉)", expandedIngredients: "玉米澱粉", allergens: [], calories: 356, protein: 0.3, fat: 0.1, saturatedFat: 0, transFat: 0, carbohydrates: 88.2, sugar: 0, sodium: 5 },
  { id: "fda_sweet_potato_flour", category: "粉類", name: "地瓜粉(樹薯/甘藷粉)", expandedIngredients: "樹薯澱粉", allergens: [], calories: 348, protein: 0.2, fat: 0.1, saturatedFat: 0, transFat: 0, carbohydrates: 86.5, sugar: 0, sodium: 4 },
  { id: "fda_wheat_flour", category: "粉類", name: "中筋麵粉", expandedIngredients: "麵粉", allergens: ["含麩質之穀物"], calories: 364, protein: 10.3, fat: 1.0, saturatedFat: 0.2, transFat: 0, carbohydrates: 76.3, sugar: 0.3, sodium: 2 },
];

// 自動偵測台灣法定過敏原關鍵字
export function detectAllergensFromName(name: string): string[] {
  const found: string[] = [];
  if (/蝦|蟹|龍蝦/.test(name)) found.push("甲殼類");
  if (/芒果/.test(name)) found.push("芒果");
  if (/花生/.test(name)) found.push("花生");
  if (/牛奶|鮮乳|奶粉|奶油|起司|乳酪/.test(name)) found.push("牛奶");
  if (/羊奶|羊乳/.test(name)) found.push("羊奶");
  if (/蛋/.test(name)) found.push("蛋");
  if (/杏仁|核桃|腰果|榛果|松子|夏威夷豆|栗子/.test(name)) found.push("堅果類");
  if (/芝麻|麻油|香油/.test(name)) found.push("芝麻");
  if (/小麥|麵粉|麵條|大麥|黑麥|燕麥|麩質/.test(name)) found.push("含麩質之穀物");
  if (/黃豆|大豆|豆腐|豆干|豆皮|豆漿|毛豆|味噌|醬油/.test(name)) found.push("大豆");
  if (/魚|鮭|鯖|鮪|鯛|鱸|鱈|虱目魚|吻仔魚/.test(name)) found.push("魚類");
  return found;
}
