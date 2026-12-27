"use client";
import { sumMacros, recommendedProtein } from "@/lib/nutrition";

type Dish = { name: string; kcal: number };

/**
 * その日の料理から推定した PFC（たんぱく質・脂質・炭水化物）バランスを表示するカード。
 * 食事記録はkcalしか持たないため、料理のカテゴリからざっくり推定した「目安」値を出す。
 */
export default function PFCCard({
  dishes,
  weightKg,
}: {
  dishes: Dish[];
  weightKg: number | null;
}) {
  const real = dishes.filter((d) => d.kcal > 0);
  if (real.length === 0) return null;

  const m = sumMacros(real);
  const protein = Math.round(m.protein);
  const fat = Math.round(m.fat);
  const carbs = Math.round(m.carbs);

  // エネルギー比（P:F:C）の帯グラフ用
  const pCal = m.protein * 4;
  const fCal = m.fat * 9;
  const cCal = m.carbs * 4;
  const totalCal = pCal + fCal + cCal || 1;
  const pPct = (pCal / totalCal) * 100;
  const fPct = (fCal / totalCal) * 100;
  const cPct = (cCal / totalCal) * 100;

  // たんぱく質の目標（体重×1.2g）
  const target = recommendedProtein(weightKg);
  const proteinPct = target ? Math.min(100, (protein / target) * 100) : 0;
  const reached = target != null && protein >= target;

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-black text-gray-400">PFCバランス（目安）</p>
        <p className="text-[10px] text-gray-400">料理からざっくり推定</p>
      </div>

      {/* たんぱく質（主役。目標バー付き） */}
      <div className="mb-3">
        <div className="flex items-end justify-between mb-1">
          <span className="text-sm font-bold text-gray-600">
            🥩 たんぱく質
          </span>
          <span className="font-black text-rose-500">
            {protein}
            <span className="text-xs font-bold text-gray-400"> g</span>
            {target != null && (
              <span className="text-xs font-bold text-gray-400"> / {target} g</span>
            )}
          </span>
        </div>
        {target != null && (
          <>
            <div className="w-full bg-gray-100 rounded-full h-2.5">
              <div
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  reached
                    ? "bg-gradient-to-r from-rose-300 to-rose-400"
                    : "bg-gradient-to-r from-rose-400 to-rose-500"
                }`}
                style={{ width: `${proteinPct}%` }}
              />
            </div>
            <p className="text-[10px] font-bold text-right mt-1">
              {reached ? (
                <span className="text-rose-500">🎉 目標クリア</span>
              ) : (
                <span className="text-gray-400">あと {target - protein} g</span>
              )}
            </p>
          </>
        )}
      </div>

      {/* 脂質・炭水化物 */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-amber-50 rounded-xl px-3 py-2 text-center">
          <p className="text-[10px] font-bold text-gray-400">🧈 脂質</p>
          <p className="font-black text-amber-500">
            {fat}
            <span className="text-xs font-bold text-gray-400"> g</span>
          </p>
        </div>
        <div className="bg-sky-50 rounded-xl px-3 py-2 text-center">
          <p className="text-[10px] font-bold text-gray-400">🍚 炭水化物</p>
          <p className="font-black text-sky-500">
            {carbs}
            <span className="text-xs font-bold text-gray-400"> g</span>
          </p>
        </div>
      </div>

      {/* エネルギー比の帯グラフ */}
      <div className="flex w-full h-2.5 rounded-full overflow-hidden">
        <div className="bg-rose-400" style={{ width: `${pPct}%` }} />
        <div className="bg-amber-400" style={{ width: `${fPct}%` }} />
        <div className="bg-sky-400" style={{ width: `${cPct}%` }} />
      </div>
      <div className="flex justify-between text-[10px] font-bold text-gray-400 mt-1">
        <span className="text-rose-400">P {Math.round(pPct)}%</span>
        <span className="text-amber-500">F {Math.round(fPct)}%</span>
        <span className="text-sky-500">C {Math.round(cPct)}%</span>
      </div>
    </div>
  );
}
