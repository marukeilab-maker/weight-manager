"use client";
import { Badge } from "@/lib/achievements";

/** 実績バッジの棚。獲得済みは色付き、未獲得はグレーで「次の目標」を示す。 */
export default function BadgeShelf({ badges }: { badges: Badge[] }) {
  const earned = badges.filter((b) => b.earned).length;
  return (
    <div className="bg-white rounded-2xl shadow-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-black text-amber-600">🏅 じっせき バッジ</p>
        <p className="text-xs font-bold text-gray-400">
          <span className="text-amber-600 font-black text-base">{earned}</span> / {badges.length}
        </p>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {badges.map((b) => (
          <div
            key={b.id}
            title={b.desc}
            className={`flex flex-col items-center justify-center rounded-xl py-2 px-1 text-center ${
              b.earned ? "bg-amber-50 border border-amber-200" : "bg-gray-50 border border-gray-100"
            }`}
          >
            <span className={`text-2xl leading-none ${b.earned ? "" : "grayscale opacity-30"}`}>
              {b.icon}
            </span>
            <span
              className={`text-[10px] font-bold mt-1 leading-tight ${
                b.earned ? "text-amber-700" : "text-gray-300"
              }`}
            >
              {b.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
