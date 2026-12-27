// PFC（たんぱく質・脂質・炭水化物）の「ざっくり推定」ロジック。
//
// 食事記録はカロリー（kcal）しか保存していないため、料理名からカテゴリを逆引きし、
// カテゴリごとの標準的な PFC エネルギー比（厚労省の食事摂取基準レンジを目安にした概算）で
// グラムに換算する。あくまで目安であり、正確な栄養計算ではない点に注意。
//
// エネルギー換算：たんぱく質・炭水化物＝4kcal/g、脂質＝9kcal/g。

import { FOOD_DATABASE } from "./foodDatabase";

export interface Macros {
  protein: number; // g
  fat: number;     // g
  carbs: number;   // g
}

// カテゴリ別の PFC エネルギー比（protein / fat / carb。合計はおおよそ1.0）
const CATEGORY_RATIO: Record<string, { p: number; f: number; c: number }> = {
  "和食":           { p: 0.18, f: 0.22, c: 0.60 },
  "洋食":           { p: 0.15, f: 0.33, c: 0.52 },
  "中華":           { p: 0.17, f: 0.30, c: 0.53 },
  "韓国・エスニック": { p: 0.18, f: 0.27, c: 0.55 },
  "ファストフード":  { p: 0.15, f: 0.37, c: 0.48 },
  "コンビニ":       { p: 0.14, f: 0.30, c: 0.56 },
  "パン":           { p: 0.11, f: 0.30, c: 0.59 },
  "惣菜":           { p: 0.17, f: 0.33, c: 0.50 },
  "スーパー惣菜":    { p: 0.17, f: 0.33, c: 0.50 },
  "サラダ・野菜":    { p: 0.15, f: 0.40, c: 0.45 },
  "肉・魚":         { p: 0.38, f: 0.47, c: 0.15 },
  "乳製品・卵":      { p: 0.20, f: 0.55, c: 0.25 },
  "果物":           { p: 0.05, f: 0.05, c: 0.90 },
  "お菓子":         { p: 0.06, f: 0.34, c: 0.60 },
  "飲み物":         { p: 0.04, f: 0.06, c: 0.90 },
  "カフェ・喫茶":    { p: 0.10, f: 0.35, c: 0.55 },
};

// 料理名がカテゴリ不明（手動入力・ざっくり入力など）の場合の標準比（バランス食）
const DEFAULT_RATIO = { p: 0.15, f: 0.27, c: 0.58 };

// 料理名 → カテゴリ の逆引きマップ（初回アクセス時に一度だけ構築）
const NAME_TO_CATEGORY: Map<string, string> = (() => {
  const m = new Map<string, string>();
  for (const f of FOOD_DATABASE) {
    if (!m.has(f.name)) m.set(f.name, f.category);
  }
  return m;
})();

/** 料理名からカテゴリを引く。見つからなければ undefined */
export function categoryForDish(name: string): string | undefined {
  return NAME_TO_CATEGORY.get(name);
}

/** カロリーとカテゴリから PFC グラムを推定する */
export function estimateMacros(kcal: number, category?: string): Macros {
  if (!kcal || kcal <= 0) return { protein: 0, fat: 0, carbs: 0 };
  const r = (category && CATEGORY_RATIO[category]) || DEFAULT_RATIO;
  return {
    protein: (kcal * r.p) / 4,
    fat: (kcal * r.f) / 9,
    carbs: (kcal * r.c) / 4,
  };
}

/** 料理（名前＋kcal）から PFC グラムを推定する */
export function estimateDishMacros(dish: { name: string; kcal: number }): Macros {
  return estimateMacros(dish.kcal, categoryForDish(dish.name));
}

/** 複数の料理の PFC を合計する */
export function sumMacros(dishes: { name: string; kcal: number }[]): Macros {
  return dishes.reduce<Macros>(
    (acc, d) => {
      const m = estimateDishMacros(d);
      acc.protein += m.protein;
      acc.fat += m.fat;
      acc.carbs += m.carbs;
      return acc;
    },
    { protein: 0, fat: 0, carbs: 0 },
  );
}

/**
 * 1日の推奨たんぱく質量（g）。
 * ダイエット中は筋肉維持のため体重1kgあたり約1.2gが目安。
 * 体重不明時は null。
 */
export function recommendedProtein(weightKg: number | null | undefined): number | null {
  if (!weightKg || weightKg <= 0) return null;
  return Math.round(weightKg * 1.2);
}
