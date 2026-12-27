import { Capacitor } from "@capacitor/core";

export interface ReminderSetting {
  enabled: boolean;
  time: string; // "HH:MM"
}

const KEY = "wm_reminder";
const NOTIF_ID = 1001;

export function getReminder(): ReminderSetting {
  if (typeof window === "undefined") return { enabled: false, time: "20:00" };
  try {
    const r = localStorage.getItem(KEY);
    if (r) return JSON.parse(r) as ReminderSetting;
  } catch {}
  return { enabled: false, time: "20:00" };
}

export function setReminder(s: ReminderSetting): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
  void syncNativeReminder(s);
}

/** Web通知の許可を要求（アプリ版=ネイティブでは別途ネイティブ許可を使う） */
export async function ensureWebPermission(): Promise<boolean> {
  if (typeof window === "undefined" || typeof Notification === "undefined") return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  try {
    return (await Notification.requestPermission()) === "granted";
  } catch {
    return false;
  }
}

/**
 * ネイティブ（iOS）で毎日指定時刻のローカル通知をスケジュールする。
 * Web/PWAでは何もしない（アプリ内のお知らせバナーで代替）。
 * プラグイン未同梱の環境でも例外を投げない。
 */
async function syncNativeReminder(s: ReminderSetting): Promise<void> {
  if (typeof window === "undefined") return;
  if (!Capacitor.isNativePlatform()) return;
  try {
    const { LocalNotifications } = await import("@capacitor/local-notifications");
    // いったん既存の予約を取り消す
    await LocalNotifications.cancel({ notifications: [{ id: NOTIF_ID }] });
    if (!s.enabled) return;
    const perm = await LocalNotifications.requestPermissions();
    if (perm.display !== "granted") return;
    const [h, m] = s.time.split(":").map(Number);
    await LocalNotifications.schedule({
      notifications: [
        {
          id: NOTIF_ID,
          title: "こたろうダイエット",
          body: "今日の体重を記録しよう！こたろうが待ってるにゃ🐾",
          schedule: { on: { hour: h, minute: m }, repeats: true },
        },
      ],
    });
  } catch {
    // 非対応環境は無視
  }
}

/** アプリ起動時に、保存済み設定どおりネイティブ通知を整える */
export async function initNativeReminder(): Promise<void> {
  await syncNativeReminder(getReminder());
}
