import { WeightRecord } from "./types";
import { calcStreak } from "./calculations";

export interface Badge {
  id: string;
  icon: string;
  label: string;
  desc: string;
  earned: boolean;
}

/**
 * 記録状況から実績バッジの一覧（獲得済み/未獲得）を返す。
 * - 連続記録（ストリーク）
 * - 通算記録回数
 * - 開始からの減量
 * - 目標達成
 */
export function computeBadges(
  records: WeightRecord[],
  opts?: { goalAchieved?: boolean }
): Badge[] {
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date));
  const streak = calcStreak(sorted.map((r) => r.date)).current;
  const count = sorted.length;
  const startW = sorted[0]?.weight ?? 0;
  const curW = sorted[sorted.length - 1]?.weight ?? startW;
  const lost = startW - curW; // プラス=減った

  return [
    { id: "streak3", icon: "🔥", label: "3日連続", desc: "3日続けて記録した", earned: streak >= 3 },
    { id: "streak7", icon: "🔥", label: "7日連続", desc: "7日続けて記録した", earned: streak >= 7 },
    { id: "streak30", icon: "🏅", label: "30日連続", desc: "30日続けて記録した", earned: streak >= 30 },
    { id: "streak100", icon: "👑", label: "100日連続", desc: "100日続けて記録した", earned: streak >= 100 },
    { id: "rec10", icon: "📝", label: "記録10回", desc: "通算10回記録した", earned: count >= 10 },
    { id: "rec50", icon: "📚", label: "記録50回", desc: "通算50回記録した", earned: count >= 50 },
    { id: "rec100", icon: "🎓", label: "記録100回", desc: "通算100回記録した", earned: count >= 100 },
    { id: "lose1", icon: "🌱", label: "−1kg", desc: "開始から1kg減った", earned: lost >= 1 },
    { id: "lose3", icon: "🌿", label: "−3kg", desc: "開始から3kg減った", earned: lost >= 3 },
    { id: "lose5", icon: "🌳", label: "−5kg", desc: "開始から5kg減った", earned: lost >= 5 },
    { id: "lose10", icon: "🏆", label: "−10kg", desc: "開始から10kg減った", earned: lost >= 10 },
    { id: "goal", icon: "🎊", label: "目標達成", desc: "目標体重に到達した", earned: !!opts?.goalAchieved },
  ];
}
