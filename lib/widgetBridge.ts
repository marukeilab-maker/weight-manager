// ホーム画面ウィジェットへ表示用データを渡すブリッジ（iOSネイティブのみ動作・Webはno-op）。
// localStorage の記録から「表示用に整形済み」の値を作り、ネイティブの WidgetBridge プラグインへ渡す。
// ネイティブ側で App Group の UserDefaults に保存し、WidgetKit を再描画する。

import { getWeightRecords, getProfile, getMealRecord } from "./storage";
import { today } from "./calculations";

interface WidgetData {
  hasData: boolean;
  weight: number;
  weightDelta: number;
  goalWeight: number;
  remainingKg: number;
  progress: number;
  calTarget: number;
  calIntake: number;
  calRemaining: number;
  dateLabel: string;
}

function buildWidgetData(): WidgetData {
  const records = getWeightRecords();
  const profile = getProfile();

  const empty: WidgetData = {
    hasData: false, weight: 0, weightDelta: 0, goalWeight: 0, remainingKg: 0,
    progress: 0, calTarget: 0, calIntake: 0, calRemaining: 0, dateLabel: "",
  };

  if (records.length === 0) return empty;

  const current = records[records.length - 1].weight;
  const previous = records.length >= 2 ? records[records.length - 2].weight : current;
  const start = records[0].weight;
  const goal = profile?.goalWeight ?? 0;

  // 目標への進捗（開始→目標を1.0とする）
  let progress = 0;
  if (goal > 0 && start > goal) {
    progress = Math.min(Math.max((start - current) / (start - goal), 0), 1);
  } else if (goal > 0 && current <= goal) {
    progress = 1;
  }

  const remainingKg = goal > 0 ? Math.max(0, current - goal) : 0;

  // カロリー
  const calTarget = profile?.targetCalories ?? 0;
  const t = today();
  const m = getMealRecord(t);
  const calIntake = (m.breakfast || 0) + (m.lunch || 0) + (m.dinner || 0) + (m.snack || 0);
  const calRemaining = calTarget - calIntake;

  const d = new Date(t + "T00:00:00");
  const dateLabel = `${d.getMonth() + 1}/${d.getDate()}`;

  return {
    hasData: true,
    weight: current,
    weightDelta: current - previous,
    goalWeight: goal,
    remainingKg,
    progress,
    calTarget,
    calIntake,
    calRemaining,
    dateLabel,
  };
}

/** ウィジェットのデータを最新化する。ネイティブ以外では何もしない。 */
export async function syncWidget(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const { Capacitor, registerPlugin } = await import("@capacitor/core");
    if (!Capacitor.isNativePlatform()) return;
    const WidgetBridge = registerPlugin<{
      update(options: { json: string }): Promise<void>;
    }>("WidgetBridge");
    const data = buildWidgetData();
    await WidgetBridge.update({ json: JSON.stringify(data) });
  } catch {
    // プラグイン未登録・Web など。ウィジェットは任意機能なので握りつぶす。
  }
}
