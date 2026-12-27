"use client";
import { useEffect, useState } from "react";
import { getWaterCups, setWaterCups } from "@/lib/storage";
import { today } from "@/lib/calculations";

const GOAL_CUPS = 8; // 目標 8杯（1杯200ml = 1.6L）
const ML_PER_CUP = 200;

/** 今日の水分（コップ杯数）を記録するカード。1杯=200ml。 */
export default function WaterTracker() {
  const [cups, setCups] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setCups(getWaterCups(today()));
    setMounted(true);
  }, []);

  function update(next: number) {
    const v = Math.max(0, Math.min(20, next));
    setCups(v);
    setWaterCups(today(), v);
  }

  if (!mounted) return null;

  const ml = cups * ML_PER_CUP;
  const reached = cups >= GOAL_CUPS;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-black text-sky-600">💧 今日の水分</p>
        <p className="text-xs font-bold text-gray-400">
          <span className="text-sky-600 font-black text-base">{cups}</span> / {GOAL_CUPS}杯
          <span className="ml-1 text-gray-300">（{(ml / 1000).toFixed(1)}L）</span>
        </p>
      </div>

      {/* コップのアイコン列（タップでその杯数に設定） */}
      <div className="flex items-center justify-between gap-1 mb-3">
        {Array.from({ length: GOAL_CUPS }).map((_, i) => {
          const filled = i < cups;
          return (
            <button
              key={i}
              onClick={() => update(i + 1 === cups ? i : i + 1)}
              aria-label={`${i + 1}杯目`}
              className="flex-1 text-2xl leading-none active:scale-90 transition-transform"
            >
              <span className={filled ? "" : "grayscale opacity-30"}>💧</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => update(cups - 1)}
          className="w-10 h-10 rounded-xl bg-gray-100 text-gray-500 font-black text-xl active:scale-95 transition-transform"
          aria-label="1杯減らす"
        >
          −
        </button>
        <button
          onClick={() => update(cups + 1)}
          className="flex-1 h-10 rounded-xl bg-sky-500 text-white font-black text-sm active:scale-95 transition-transform flex items-center justify-center gap-1"
        >
          ＋ コップ1杯（{ML_PER_CUP}ml）
        </button>
      </div>

      {reached && (
        <p className="text-center text-[11px] font-bold text-sky-600 mt-2">
          🎉 目標達成！水分ばっちりだにゃ
        </p>
      )}
    </div>
  );
}
